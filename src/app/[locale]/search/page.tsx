import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import {
  Container,
  ResponsiveGrid,
  Section,
} from "@/components/layout/primitives";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/layout/states";
import { RetryCatalog } from "@/features/home/retry-catalog";
import { HotelSearch } from "@/features/hotel-search/hotel-search";
import {
  DESTINATION_LIMIT,
  STAY_LIMIT,
  readSearch,
  searchInput,
  validateSearch,
  type SearchDraft,
} from "@/features/hotel-search/search-params";
import { CatalogHotelCard } from "@/features/stays/catalog-hotel-card";
import { GraphQLProvider } from "@/graphql/client/provider";
import { getServerGraphQLClient } from "@/graphql/client/server";
import { readPublicQuery } from "@/graphql/errors/read-query";
import { SearchHotelsDocument } from "@/graphql/generated/graphql";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/search">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Search" });
  return { title: t("title") + " · BookNest" };
}

async function Results({ draft }: { draft: SearchDraft }) {
  await connection();
  const [t, errors] = await Promise.all([
    getTranslations("Search"),
    getTranslations("Errors"),
  ]);
  const invalid = validateSearch(draft);
  if (invalid) {
    const description =
      invalid === "stayLimit"
        ? t(invalid, { max: STAY_LIMIT })
        : invalid === "destinationLimit"
          ? t(invalid, { max: DESTINATION_LIMIT })
          : t(invalid);
    return (
      <ErrorState title={errors("validation")} description={description} />
    );
  }

  const client = await getServerGraphQLClient();
  const result = await readPublicQuery(
    client
      .query({
        query: SearchHotelsDocument,
        variables: { input: searchInput(draft) },
      })
      .then(({ data }) => data?.searchHotels),
  );

  if (!result.ok) {
    return (
      <ErrorState
        title={errors("catalogTitle")}
        description={errors(result.error)}
        action={<RetryCatalog />}
      />
    );
  }
  if (result.data.items.length === 0) {
    return <EmptyState title={t("emptyTitle")} description={t("emptyCopy")} />;
  }

  return (
    <div className="grid gap-4">
      <p role="status" className="text-small text-muted-foreground">
        {t("results", { count: result.data.total })}
      </p>
      <ResponsiveGrid>
        {result.data.items.map(({ hotel, city, country }) => (
          <CatalogHotelCard
            key={hotel._id}
            hotel={hotel}
            location={city.cityName + ", " + country.countryName}
          />
        ))}
      </ResponsiveGrid>
    </div>
  );
}

export default async function SearchPage({
  params,
  searchParams,
}: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const [t, loading, navigation, query] = await Promise.all([
    getTranslations("Search"),
    getTranslations("Loading"),
    getTranslations("Navigation"),
    searchParams,
  ]);
  const draft = readSearch(query);

  return (
    <main id="main-content" tabIndex={-1}>
      <Container>
        <header className="grid gap-3 pt-9 pb-6 sm:pt-12">
          <Link
            href="/"
            className="w-fit text-small font-medium text-primary underline underline-offset-4"
          >
            {navigation("home")}
          </Link>
          <h1 className="font-display text-h1 text-primary">{t("title")}</h1>
        </header>
        <GraphQLProvider locale={locale}>
          <HotelSearch key={JSON.stringify(draft)} initial={draft} />
        </GraphQLProvider>
        <Section className="pt-6 sm:pt-8" aria-label={t("title")}>
          <Suspense fallback={<LoadingState label={loading("hotels")} />}>
            <Results draft={draft} />
          </Suspense>
        </Section>
      </Container>
    </main>
  );
}
