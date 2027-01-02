import { ArrowDownRight, ArrowRight, MapPin } from "lucide-react";
import Image from "next/image";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import {
  Container,
  ResponsiveGrid,
  Section,
  SectionHeading,
} from "@/components/layout/primitives";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/layout/states";
import { buttonVariants } from "@/components/ui/button";
import { CatalogHotelCard } from "@/features/stays/catalog-hotel-card";
import { getServerGraphQLClient } from "@/graphql/client/server";
import { readPublicQuery } from "@/graphql/errors/read-query";
import type { GraphQLErrorMessage } from "@/graphql/errors/classify";
import {
  GetCategoriesDocument,
  GetFeaturedCitiesDocument,
  GetFeaturedCountriesDocument,
  GetFeaturedHotelsDocument,
} from "@/graphql/generated/graphql";
import { Link } from "@/i18n/navigation";
import { RetryCatalog } from "./retry-catalog";

const destinationPhoto: Record<string, { src: string; order: number }> = {
  "france/paris": { src: "/images/booknest/destination-paris.webp", order: 0 },
  japan: { src: "/images/booknest/destination-japan.webp", order: 1 },
  "south-korea/seoul": {
    src: "/images/booknest/destination-seoul.webp",
    order: 2,
  },
};

const categoryPhoto: Record<string, string> = {
  "luxury-hotels": "/images/booknest/stay-luxury.webp",
  "beach-resorts": "/images/booknest/stay-beach.webp",
  "boutique-hotels": "/images/booknest/stay-boutique.webp",
};

async function CatalogError({ error }: { error: GraphQLErrorMessage }) {
  const t = await getTranslations("Errors");
  return (
    <ErrorState
      title={t("catalogTitle")}
      description={t(error)}
      action={<RetryCatalog />}
    />
  );
}

export async function CatalogLoading() {
  const t = await getTranslations("Loading");
  return (
    <ResponsiveGrid>
      {[0, 1, 2].map((index) => (
        <LoadingState key={index} label={t("catalog")} />
      ))}
    </ResponsiveGrid>
  );
}

export async function Destinations() {
  await connection();
  const client = await getServerGraphQLClient();
  const [countries, cities, t, empty] = await Promise.all([
    readPublicQuery(
      client
        .query({
          query: GetFeaturedCountriesDocument,
          variables: { input: { pageSize: 10 } },
        })
        .then(({ data }) => data?.getFeaturedCountries),
    ),
    readPublicQuery(
      client
        .query({
          query: GetFeaturedCitiesDocument,
          variables: { input: { pageSize: 16 } },
        })
        .then(({ data }) => data?.getFeaturedCities),
    ),
    getTranslations("Homepage"),
    getTranslations("Empty"),
  ]);

  const countryItems = countries.ok ? countries.data.items : [];
  const parentCountries = new Map(
    countryItems.map((country) => [country._id, country]),
  );
  const entries = [
    ...countryItems.map(({ _id, countryName, countrySlug }) => ({
      id: _id,
      slug: countrySlug,
      name: countryName,
      detail: t("country"),
      query: { destination: countryName, countrySlug },
    })),
    ...(cities.ok ? cities.data.items : []).map(
      ({ _id, cityName, citySlug, countryId }) => {
        const country = parentCountries.get(countryId);
        return {
          id: _id,
          slug: country ? country.countrySlug + "/" + citySlug : citySlug,
          name: cityName,
          detail: country?.countryName ?? t("city"),
          query: country
            ? {
                destination: cityName,
                citySlug,
                countrySlug: country.countrySlug,
              }
            : { destination: cityName },
        };
      },
    ),
  ]
    .sort(
      (a, b) =>
        (destinationPhoto[a.slug]?.order ?? 10) -
        (destinationPhoto[b.slug]?.order ?? 10),
    )
    .slice(0, 3);

  if (!entries.length) {
    if (!countries.ok) return <CatalogError error={countries.error} />;
    if (!cities.ok) return <CatalogError error={cities.error} />;
    return (
      <EmptyState
        title={empty("catalogTitle")}
        description={t("emptyDestinations")}
      />
    );
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr] lg:gap-5">
        {entries.map(({ id, slug, name, detail, query }) => {
          const picture = destinationPhoto[slug];
          return (
            <Link
              key={id}
              href={{ pathname: "/search", query }}
              className="group relative isolate flex min-h-64 items-end overflow-hidden rounded-lg bg-primary p-5 text-primary-foreground sm:min-h-72 lg:min-h-[23rem] lg:p-6"
            >
              {picture ? (
                <Image
                  src={picture.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="-z-20 object-cover object-center transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              ) : (
                <MapPin
                  aria-hidden="true"
                  className="absolute inset-x-0 top-10 mx-auto size-16 stroke-1 text-accent/60"
                />
              )}
              {picture && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-linear-to-t from-[#091b17]/95 via-[#091b17]/25 to-transparent"
                />
              )}
              <div className="flex w-full items-end justify-between gap-3">
                <div>
                  <span className="text-caption font-semibold">{detail}</span>
                  <h3 className="mt-1 font-display text-h3">{name}</h3>
                </div>
                <ArrowDownRight
                  aria-hidden="true"
                  className="mb-1 size-5 shrink-0 text-accent"
                />
              </div>
            </Link>
          );
        })}
      </div>
      {entries.some(({ slug }) => Boolean(destinationPhoto[slug])) && (
        <p className="mt-3 text-end text-caption text-muted-foreground">
          {t("illustrative")}
        </p>
      )}
    </>
  );
}

export async function StayTypes() {
  await connection();
  const client = await getServerGraphQLClient();
  const [result, t, empty] = await Promise.all([
    readPublicQuery(
      client
        .query({
          query: GetCategoriesDocument,
          variables: { input: { pageSize: 12 } },
        })
        .then(({ data }) => data?.getCategories),
    ),
    getTranslations("Homepage"),
    getTranslations("Empty"),
  ]);

  if (!result.ok) return <CatalogError error={result.error} />;
  if (!result.data.items.length)
    return (
      <EmptyState
        title={empty("catalogTitle")}
        description={empty("categories")}
      />
    );

  const pictured = result.data.items.filter(({ categorySlug }) =>
    Boolean(categoryPhoto[categorySlug]),
  );
  const other = result.data.items.filter(
    ({ categorySlug }) => !categoryPhoto[categorySlug],
  );

  return (
    <>
      {pictured.length > 0 && (
        <ResponsiveGrid>
          {pictured.map(({ _id, categorySlug, categoryName }) => (
            <Link
              key={_id}
              href={{ pathname: "/search", query: { categoryId: _id } }}
              className="group overflow-hidden rounded-lg border border-border bg-surface text-primary"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={categoryPhoto[categorySlug]}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 32vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transition-none"
                />
              </div>
              <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                <h3 className="font-display text-h4">{categoryName}</h3>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
              </div>
            </Link>
          ))}
        </ResponsiveGrid>
      )}
      {other.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {other.map(({ _id, categoryName }) => (
            <Link
              key={_id}
              href={{ pathname: "/search", query: { categoryId: _id } }}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {categoryName}
            </Link>
          ))}
        </div>
      )}
      {pictured.length > 0 && (
        <p className="mt-3 text-end text-caption text-muted-foreground">
          {t("illustrative")}
        </p>
      )}
    </>
  );
}

export async function FeaturedHotels() {
  await connection();
  const client = await getServerGraphQLClient();
  const [result, t] = await Promise.all([
    readPublicQuery(
      client
        .query({
          query: GetFeaturedHotelsDocument,
          variables: { input: { pageSize: 6 } },
        })
        .then(({ data }) => data?.getFeaturedHotels),
    ),
    getTranslations("Homepage"),
  ]);

  if (!result.ok) return <CatalogError error={result.error} />;
  if (!result.data.items.length) {
    return (
      <div className="flex flex-col items-start justify-between gap-5 rounded-lg border border-border bg-secondary/45 p-6 sm:p-8 lg:flex-row lg:items-center">
        <div>
          <h3 className="font-display text-h3 text-primary">
            {t("featuredEmptyTitle")}
          </h3>
          <p className="mt-2 max-w-[60ch] text-small text-muted-foreground">
            {t("featuredEmptyCopy")}
          </p>
        </div>
        <Link
          href="/#destinations"
          className={buttonVariants({ variant: "outline" })}
        >
          {t("viewDestinations")} <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    );
  }
  return (
    <ResponsiveGrid>
      {result.data.items.map((hotel) => (
        <CatalogHotelCard key={hotel._id} hotel={hotel} useHomepageDraft />
      ))}
    </ResponsiveGrid>
  );
}

export function DiscoverySection({
  id,
  title,
  description,
  shaded,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  shaded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Section
      id={id}
      aria-labelledby={id + "-heading"}
      className={shaded ? "bg-secondary" : undefined}
    >
      <Container>
        <SectionHeading
          id={id + "-heading"}
          title={title}
          description={description}
        />
        {children}
      </Container>
    </Section>
  );
}
