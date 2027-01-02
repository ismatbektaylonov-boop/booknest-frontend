import { MapPin, SearchX, SlidersHorizontal, X } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/layout/primitives";
import { EmptyState, ErrorState } from "@/components/layout/states";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RetryCatalog } from "@/features/home/retry-catalog";
import { CatalogHotelCard } from "@/features/stays/catalog-hotel-card";
import { getServerGraphQLClient } from "@/graphql/client/server";
import { readPublicQuery } from "@/graphql/errors/read-query";
import { SearchHotelsDocument } from "@/graphql/generated/graphql";
import { Link } from "@/i18n/navigation";
import { FilterDrawer, FilterForm, SearchSortControl } from "./filter-controls";
import { SearchPagination } from "./search-pagination";
import { DESTINATION_LIMIT, STAY_LIMIT } from "./search-params";
import {
  getSearchReferences,
  type SearchReferences,
} from "./search-references";
import {
  changeCurrency,
  defaultSearch,
  priceInput,
  searchQuery,
  searchVariables,
  validateSearchState,
  type SearchState,
} from "./search-state";

const grid = "grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:gap-6";

export async function SearchSkeleton() {
  const t = await getTranslations("Loading");
  return (
    <Container>
      <div
        role="status"
        className="grid gap-6 pt-7 pb-14 lg:grid-cols-[16.5rem_minmax(0,1fr)]"
      >
        <span className="sr-only">{t("hotels")}</span>
        <Skeleton aria-hidden="true" className="hidden h-96 lg:block" />
        <div aria-hidden="true" className="grid gap-4">
          <Skeleton className="h-11 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <div className={grid}>
            {[0, 1, 2, 3].map((index) => (
              <Skeleton key={index} className="aspect-[5/4] rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </Container>
  );
}

async function readResults(state: SearchState) {
  const client = await getServerGraphQLClient();
  return readPublicQuery(
    client
      .query({
        query: SearchHotelsDocument,
        variables: { input: searchVariables(state) },
      })
      .then(({ data }) => data?.searchHotels),
  );
}

function selectedDestination(state: SearchState, refs: SearchReferences) {
  const country = refs.countries.find(({ slug }) => slug === state.countrySlug);
  const city = refs.cities.find(
    ({ slug, countryId }) =>
      slug === state.citySlug && countryId === country?.id,
  );
  return city?.name ?? country?.name ?? state.destination.trim();
}

async function appliedFilters(state: SearchState, refs: SearchReferences) {
  const [t, search, locale] = await Promise.all([
    getTranslations("SearchResults"),
    getTranslations("Search"),
    getLocale(),
  ]);
  const chips: { key: string; label: string; next: SearchState }[] = [];
  function add(key: string, label: string, patch: Partial<SearchState>) {
    chips.push({ key, label, next: { ...state, ...patch, page: "1" } });
  }

  const destination = selectedDestination(state, refs);
  if (
    (destination && destination !== state.hotelName) ||
    state.countrySlug ||
    state.citySlug
  ) {
    add("destination", destination || search("destination"), {
      destination: "",
      countrySlug: "",
      citySlug: "",
    });
  }
  if (state.hotelName)
    add("hotelName", state.hotelName, {
      hotelName: "",
      ...(state.destination === state.hotelName ? { destination: "" } : {}),
    });
  if (state.checkIn && state.checkOut) {
    const format = new Intl.DateTimeFormat(locale, {
      dateStyle: "medium",
      timeZone: "UTC",
    });
    const arrival = new Date(state.checkIn + "T00:00:00Z");
    const departure = new Date(state.checkOut + "T00:00:00Z");
    const label =
      Number.isFinite(arrival.valueOf()) && Number.isFinite(departure.valueOf())
        ? format.format(arrival) + " – " + format.format(departure)
        : search("checkIn") + " / " + search("checkOut");
    add("dates", label, { checkIn: "", checkOut: "" });
  }
  if (
    state.adults !== defaultSearch.adults ||
    state.children !== defaultSearch.children ||
    state.rooms !== defaultSearch.rooms
  ) {
    add(
      "guests",
      t("guestSummary", {
        adults: state.adults,
        children: state.children,
        rooms: state.rooms,
      }),
      {
        adults: defaultSearch.adults,
        children: defaultSearch.children,
        rooms: defaultSearch.rooms,
      },
    );
  }
  for (const [key, options] of [
    ["categoryIds", refs.categories],
    ["hotelAmenityIds", refs.amenities],
    ["roomAmenityIds", refs.amenities],
  ] as const) {
    for (const value of state[key]) {
      const name = options.find(({ id }) => id === value)?.name;
      const group =
        key === "categoryIds"
          ? "category"
          : key === "hotelAmenityIds"
            ? "hotelAmenities"
            : "roomAmenities";
      add(
        key + value,
        name && key === "roomAmenityIds"
          ? t("roomFilter", { name })
          : (name ?? t(group)),
        { [key]: state[key].filter((item) => item !== value) },
      );
    }
  }
  for (const value of state.stars) {
    add("stars" + value, t("starOption", { count: Number(value) || 0 }), {
      stars: state.stars.filter((item) => item !== value),
    });
  }
  if (state.featured)
    add(
      "featured",
      t(state.featured === "true" ? "featuredOnly" : "otherStays"),
      { featured: "" },
    );
  if (state.currency)
    add("currency", state.currency, changeCurrency(state, ""));
  for (const key of ["minPrice", "maxPrice"] as const) {
    if (!state[key]) continue;
    const amount = priceInput(state[key], state.currency, locale);
    add(
      key,
      t(key === "minPrice" ? "min" : "max") +
        (amount ? " " + state.currency + " " + amount : ""),
      { [key]: "" },
    );
  }
  return chips;
}

export async function SearchBrowse({
  state,
  malformed,
}: {
  state: SearchState;
  malformed: boolean;
}) {
  const invalid = malformed ? "invalidFilters" : validateSearchState(state);
  const [t, search, errors, refs, result] = await Promise.all([
    getTranslations("SearchResults"),
    getTranslations("Search"),
    getTranslations("Errors"),
    getSearchReferences(),
    invalid ? null : readResults(state),
  ]);
  const chips = await appliedFilters(state, refs);
  const destination = selectedDestination(state, refs);
  const page = result?.ok ? result.data.page : Number(state.page);
  const total = result?.ok ? result.data.total : undefined;
  const totalPages = result?.ok
    ? Math.min(1000, Math.ceil(result.data.total / result.data.pageSize))
    : 0;
  const clear = (
    <Link
      href="/search"
      prefetch={false}
      className={buttonVariants({ variant: "outline" })}
    >
      {t("clear")}
    </Link>
  );

  return (
    <Container>
      <div className="grid min-w-0 gap-5 pt-6 pb-14 sm:gap-7 sm:pt-9 lg:grid-cols-[16.5rem_minmax(0,1fr)] xl:gap-9 xl:pb-20">
        <aside
          className="hidden self-start rounded-lg border border-border bg-surface p-5 lg:block"
          aria-label={t("filters")}
        >
          <div className="mb-4 flex items-start justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-h4 text-primary">
              <SlidersHorizontal
                aria-hidden="true"
                className="size-4 shrink-0 text-primary"
              />
              {t("filters")}
            </h2>
            {(chips.length > 0 ||
              invalid ||
              state.sort !== defaultSearch.sort) && (
              <Link
                href="/search"
                prefetch={false}
                className="text-end text-caption font-semibold text-primary underline underline-offset-4"
              >
                {t("clear")}
              </Link>
            )}
          </div>
          <FilterForm state={state} references={refs} />
        </aside>

        <section className="min-w-0" aria-labelledby="search-results-title">
          <header className="mb-5 grid min-w-0 gap-3">
            <div className="flex min-w-0 items-start gap-3">
              {destination && (
                <MapPin
                  aria-hidden="true"
                  className="mt-2.5 hidden size-6 shrink-0 text-primary sm:block"
                  strokeWidth={1.5}
                />
              )}
              <h1
                id="search-results-title"
                className="min-w-0 wrap-break-word font-display text-h1 text-primary"
              >
                {destination
                  ? t("forDestination", { destination })
                  : search("title")}
              </h1>
            </div>
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              {total !== undefined ? (
                <p
                  role="status"
                  className="me-auto text-small text-muted-foreground"
                >
                  {search("results", { count: total })}
                </p>
              ) : (
                <span className="me-auto" />
              )}
              <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-2 min-[480px]:w-auto">
                <FilterDrawer state={state} references={refs} />
                <SearchSortControl state={state} />
              </div>
            </div>
            {chips.length > 0 && (
              <ul
                aria-label={t("applied")}
                className="flex flex-wrap items-center gap-2"
              >
                {chips.map(({ key, label, next }) => (
                  <li key={key} className="min-w-0 max-w-full">
                    <Link
                      href={{ pathname: "/search", query: searchQuery(next) }}
                      prefetch={false}
                      scroll={false}
                      aria-label={t("remove", { filter: label })}
                      className="inline-flex min-h-9 max-w-full items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-caption text-primary hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="min-w-0 wrap-break-word">{label}</span>
                      <X aria-hidden="true" className="size-3.5 shrink-0" />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/search"
                    prefetch={false}
                    className="inline-flex min-h-9 items-center px-1.5 text-caption font-semibold text-primary underline underline-offset-4 lg:hidden"
                  >
                    {t("clear")}
                  </Link>
                </li>
              </ul>
            )}
          </header>
          {invalid ? (
            <ErrorState
              title={errors("validation")}
              description={
                invalid === "currencyRequired" ||
                invalid === "priceOrder" ||
                invalid === "invalidPrice" ||
                invalid === "invalidCurrency"
                  ? t(invalid)
                  : invalid === "stayLimit"
                    ? search(invalid, { max: STAY_LIMIT })
                    : invalid === "destinationLimit"
                      ? search(invalid, { max: DESTINATION_LIMIT })
                      : search(invalid)
              }
              action={clear}
            />
          ) : result && !result.ok ? (
            <ErrorState
              title={t("unavailableTitle")}
              description={errors(result.error)}
              action={<RetryCatalog />}
            />
          ) : result?.ok && result.data.items.length === 0 ? (
            total && page > totalPages ? (
              <EmptyState
                title={t("pageEmpty")}
                description={t("pageEmptyCopy")}
                action={
                  <Link
                    href={{
                      pathname: "/search",
                      query: searchQuery({ ...state, page: "1" }),
                    }}
                    prefetch={false}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    {t("firstPage")}
                  </Link>
                }
              />
            ) : chips.length > 0 ? (
              <EmptyState
                title={search("emptyTitle")}
                description={t("noMatches")}
                action={clear}
              />
            ) : (
              <div className="relative overflow-hidden rounded-lg border border-border bg-surface px-6 py-12 sm:px-10 sm:py-14">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -end-14 -top-20 size-72 rounded-full border border-accent/30 shadow-[0_0_0_1.75rem_var(--muted)] opacity-60"
                />
                <div className="relative max-w-lg">
                  <span className="mb-5 grid size-11 place-items-center rounded-full bg-secondary text-primary">
                    <SearchX aria-hidden="true" className="size-5" />
                  </span>
                  <h2 className="font-display text-h3 text-primary">
                    {t("emptyTitle")}
                  </h2>
                  <p className="mt-2 text-small text-muted-foreground">
                    {t("emptyCopy")}
                  </p>
                </div>
              </div>
            )
          ) : result?.ok ? (
            <>
              <div className={grid}>
                {result.data.items.map(
                  (
                    { hotel, city, country, category, amenities, offers },
                    index,
                  ) => (
                    <CatalogHotelCard
                      key={hotel._id}
                      hotel={hotel}
                      stay={state}
                      location={city.cityName + ", " + country.countryName}
                      searchResult={{
                        category,
                        amenities,
                        offers,
                        currency: state.currency,
                        dateAware: result.data.dateAware,
                        eager: index === 0,
                      }}
                    />
                  ),
                )}
              </div>
              <SearchPagination
                state={state}
                page={page}
                totalPages={totalPages}
              />
            </>
          ) : null}
        </section>
      </div>
    </Container>
  );
}
