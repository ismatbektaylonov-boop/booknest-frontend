import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/primitives";
import { HotelSearch } from "@/features/hotel-search/hotel-search";
import {
  SearchBrowse,
  SearchSkeleton,
} from "@/features/hotel-search/search-browse";
import {
  readSearchState,
  searchQuery,
} from "@/features/hotel-search/search-state";
import { GraphQLProvider } from "@/graphql/client/provider";
import { isLocale } from "@/i18n/locales";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/search">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Search" });
  return { title: t("title") + " · BookNest" };
}

export default async function SearchPage({
  params,
  searchParams,
}: PageProps<"/[locale]/search">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const { state, malformed } = readSearchState(await searchParams);
  const key = JSON.stringify(searchQuery(state)) + malformed;
  return (
    <main id="main-content" tabIndex={-1}>
      <div className="border-b border-border bg-secondary/40 py-4 sm:py-6">
        <Container>
          <GraphQLProvider locale={locale}>
            <HotelSearch key={key} initial={state} results={state} />
          </GraphQLProvider>
        </Container>
      </div>
      <Suspense key={key} fallback={<SearchSkeleton />}>
        <SearchBrowse state={state} malformed={malformed} />
      </Suspense>
    </main>
  );
}
