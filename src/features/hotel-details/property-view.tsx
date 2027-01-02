import { ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Container, ResponsiveGrid } from "@/components/layout/primitives";
import { LoadingState } from "@/components/layout/states";
import { buttonVariants } from "@/components/ui/button";
import {
  getSearchReferences,
  type SearchReferences,
} from "@/features/hotel-search/search-references";
import { CatalogHotelCard } from "@/features/stays/catalog-hotel-card";
import {
  catalogMediaOrigin,
  catalogPhotos,
} from "@/features/stays/catalog-media";
import { HotelStars, type HotelStarRating } from "@/features/stays/indicators";
import { GraphQLProvider } from "@/graphql/client/provider";
import type { GetHotelDetailsQuery } from "@/graphql/generated/graphql";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/locales";
import { getRelatedProperties } from "./property-data";
import { PropertyGallery } from "./property-gallery";
import { hotelCoordinates, officialWebsite } from "./property-path";
import { RoomSelection } from "./room-selection";
import { ShareProperty } from "./share-property";
import { stayQuery, validateRoomStay, type StayDraft } from "./stay-selection";

type Property = GetHotelDetailsQuery["getHotel"];

const facilities = new Set([
  "swimming-pool",
  "fitness-center",
  "spa-wellness",
  "restaurant",
  "parking",
]);

function starCount(stars: number): stars is HotelStarRating {
  return Number.isInteger(stars) && stars >= 1 && stars <= 5;
}

function resolveLocation(hotel: Property, references: SearchReferences) {
  const country = references.countries.find(
    (item) => item.id === hotel.countryId,
  );
  const city = references.cities.find(
    (item) => item.id === hotel.cityId && item.countryId === hotel.countryId,
  );
  return {
    country,
    city,
    destination: [city?.name, country?.name].filter(Boolean).join(", "),
  };
}

async function RelatedProperties({
  hotel,
  stay,
  destination,
}: {
  hotel: Property;
  stay: StayDraft;
  destination: string;
}) {
  const hotels = await getRelatedProperties(hotel.cityId, hotel.hotelSlug);
  if (!hotels.length) return null;
  const t = await getTranslations("Property");
  return (
    <section
      aria-labelledby="related-title"
      className="grid gap-4 border-t border-border pt-8"
    >
      <h2 id="related-title" className="font-display text-h2 text-primary">
        {t("related")}
      </h2>
      <ResponsiveGrid>
        {hotels.map((item) => (
          <CatalogHotelCard
            key={item._id}
            hotel={item}
            stay={stay}
            location={destination}
          />
        ))}
      </ResponsiveGrid>
    </section>
  );
}

export async function PropertyView({
  hotel,
  locale,
  initial,
  malformed,
}: {
  hotel: Property;
  locale: Locale;
  initial: StayDraft;
  malformed: boolean;
}) {
  const [t, nav, labels, loading, refs] = await Promise.all([
    getTranslations("Property"),
    getTranslations("Navigation"),
    getTranslations("Hotels"),
    getTranslations("Loading"),
    getSearchReferences(),
  ]);
  const { country, city, destination } = resolveLocation(hotel, refs);
  const category = refs.categories.find(
    (item) => item.id === hotel.categoryId,
  )?.name;
  const amenities = refs.amenities.filter((item) =>
    hotel.hotelAmenities.includes(item.id),
  );
  const propertyFacilities = amenities.filter((item) =>
    facilities.has(item.slug),
  );
  const everydayAmenities = amenities.filter(
    (item) => !facilities.has(item.slug),
  );
  const coords = hotelCoordinates(hotel.hotelLocation);
  const coordinateFormat = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 6,
  });
  const website = officialWebsite(hotel.hotelWebsite);
  const origin = catalogMediaOrigin();
  const photos = catalogPhotos(hotel.hotelImages, origin, hotel.hotelSlug);
  const policies = [
    [t("cancellation"), hotel.hotelPolicies?.cancellationPolicy],
    [t("childrenPolicy"), hotel.hotelPolicies?.childPolicy],
    [t("pets"), hotel.hotelPolicies?.petPolicy],
    [t("smoking"), hotel.hotelPolicies?.smokingPolicy],
    [t("additionalPolicy"), hotel.hotelPolicies?.additionalInformation],
  ].filter(([, value]) => value?.trim());
  const hasPolicies =
    policies.length > 0 || !!hotel.hotelCheckIn || !!hotel.hotelCheckOut;
  const hasOverview = !!hotel.hotelDescription || amenities.length > 0;
  const hasLocation = !!hotel.hotelAddress || !!coords || !!website;

  return (
    <main id="main-content" tabIndex={-1}>
      <Container className="pt-5 sm:pt-8">
        <nav aria-label={t("breadcrumb")} className="mb-5">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-caption text-muted-foreground">
            <li>
              <Link href="/" className="underline-offset-4 hover:underline">
                {nav("home")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                prefetch={false}
                href={{
                  pathname: "/search",
                  query: {
                    ...stayQuery(initial),
                    ...(country ? { countrySlug: country.slug } : {}),
                    ...(city ? { citySlug: city.slug } : {}),
                  },
                }}
                className="underline-offset-4 hover:underline"
              >
                {destination || nav("search")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li
              aria-current="page"
              className="min-w-0 wrap-break-word font-semibold text-primary"
            >
              {hotel.hotelName}
            </li>
          </ol>
        </nav>
        <header className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-7">
          <div className="grid min-w-0 flex-1 gap-2">
            {(category || starCount(hotel.hotelStars)) && (
              <div className="flex flex-wrap items-center gap-3">
                {category && (
                  <p className="text-small text-muted-foreground">{category}</p>
                )}
                {starCount(hotel.hotelStars) && (
                  <HotelStars
                    stars={hotel.hotelStars}
                    label={labels("stars", { count: hotel.hotelStars })}
                  />
                )}
              </div>
            )}
            <h1 className="wrap-break-word font-display text-h1 text-primary">
              {hotel.hotelName}
            </h1>
            {(hotel.hotelAddress || destination) && (
              <p className="flex min-w-0 items-start gap-2 text-small text-muted-foreground">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <span className="wrap-break-word">
                  {hotel.hotelAddress || destination}
                </span>
              </p>
            )}
          </div>
          <ShareProperty name={hotel.hotelName} />
        </header>
        <PropertyGallery name={hotel.hotelName} photos={photos} />
      </Container>

      <nav
        aria-label={t("sections")}
        className="sticky top-(--site-header-height) z-30 mt-5 border-y border-border bg-background/95 backdrop-blur sm:mt-7"
      >
        <Container className="flex flex-wrap items-center gap-x-5 gap-y-1 py-2">
          {[
            ...(hasOverview ? [{ key: "overview", name: t("overview") }] : []),
            { key: "rooms", name: t("roomsTitle") },
            ...(hasPolicies ? [{ key: "policies", name: t("policies") }] : []),
            ...(hasLocation ? [{ key: "location", name: t("location") }] : []),
          ].map(({ key, name }) => (
            <a
              key={key}
              href={"#" + key}
              className="inline-flex min-h-8 items-center text-small font-semibold text-primary underline-offset-4 hover:underline"
            >
              {name}
            </a>
          ))}
        </Container>
      </nav>

      <Container className="grid min-w-0 gap-8 pt-7 pb-16 sm:gap-10 sm:pt-10">
        {hasOverview && (
          <section
            id="overview"
            className="grid scroll-mt-36 gap-5 border-b border-border pb-8"
            aria-labelledby="overview-title"
          >
            <h2
              id="overview-title"
              className="font-display text-h2 text-primary"
            >
              {t("overview")}
            </h2>
            {hotel.hotelDescription && (
              <p className="max-w-[72ch] whitespace-pre-line wrap-break-word text-body text-muted-foreground">
                {hotel.hotelDescription}
              </p>
            )}
            {(everydayAmenities.length > 0 ||
              propertyFacilities.length > 0) && (
              <div className="grid max-w-4xl gap-4 sm:grid-cols-2">
                {[
                  { label: labels("amenities"), items: everydayAmenities },
                  { label: t("facilities"), items: propertyFacilities },
                ]
                  .filter(({ items }) => items.length > 0)
                  .map(({ label, items }) => (
                    <div
                      key={label}
                      className="rounded-lg border border-border bg-surface p-4 sm:p-5"
                    >
                      <h3 className="mb-2 font-display text-h4 text-primary">
                        {label}
                      </h3>
                      <ul className="grid gap-1 text-small text-muted-foreground">
                        {items.map(({ id, name }) => (
                          <li key={id}>{name}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
              </div>
            )}
          </section>
        )}

        <GraphQLProvider locale={locale}>
          <RoomSelection
            key={hotel.hotelSlug + JSON.stringify(initial) + malformed}
            hotelSlug={hotel.hotelSlug}
            initial={initial}
            malformed={malformed}
            timezone={hotel.hotelTimezone}
            mediaOrigin={origin}
            amenities={refs.amenities}
            initialIssue={
              malformed
                ? "invalidFilters"
                : initial.checkIn || initial.checkOut
                  ? validateRoomStay(initial, hotel.hotelTimezone)
                  : null
            }
            cancellation={hotel.hotelPolicies?.cancellationPolicy}
          />
        </GraphQLProvider>

        {(hasPolicies || hasLocation) && (
          <div className="grid gap-6 border-t border-border pt-8 lg:grid-cols-2">
            {hasPolicies && (
              <section
                id="policies"
                className="scroll-mt-36 rounded-lg border border-border bg-surface p-5 sm:p-7"
                aria-labelledby="policies-title"
              >
                <h2
                  id="policies-title"
                  className="mb-4 font-display text-h3 text-primary"
                >
                  {t("policies")}
                </h2>
                {(hotel.hotelCheckIn || hotel.hotelCheckOut) && (
                  <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md bg-secondary/60 p-3 text-small">
                    <Clock3
                      aria-hidden="true"
                      className="size-4 shrink-0 text-primary"
                    />
                    {hotel.hotelCheckIn && (
                      <span>
                        {t("arrivalAt", { time: hotel.hotelCheckIn })}
                      </span>
                    )}
                    {hotel.hotelCheckOut && (
                      <span>
                        {t("departureAt", { time: hotel.hotelCheckOut })}
                      </span>
                    )}
                  </div>
                )}
                <dl className="grid gap-3 text-small">
                  {policies.map(([label, text]) => (
                    <div key={label}>
                      <dt className="font-semibold text-primary">{label}</dt>
                      <dd className="whitespace-pre-line wrap-break-word text-muted-foreground">
                        {text}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {hasLocation && (
              <section
                id="location"
                className="scroll-mt-36 rounded-lg border border-border bg-secondary/50 p-5 sm:p-7"
                aria-labelledby="location-title"
              >
                <h2
                  id="location-title"
                  className="mb-4 font-display text-h3 text-primary"
                >
                  {t("location")}
                </h2>
                {destination && (
                  <p className="font-semibold text-primary">{destination}</p>
                )}
                {hotel.hotelAddress && (
                  <p className="mt-1 whitespace-pre-line wrap-break-word text-small text-muted-foreground">
                    {hotel.hotelAddress}
                  </p>
                )}
                {coords && (
                  <p className="mt-3 text-small text-muted-foreground">
                    {t("coordinates", {
                      latitude: coordinateFormat.format(coords.latitude),
                      longitude: coordinateFormat.format(coords.longitude),
                    })}
                  </p>
                )}
                {(coords || website) && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {coords && (
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href={`https://www.openstreetmap.org/?mlat=${coords.latitude}&mlon=${coords.longitude}#map=16/${coords.latitude}/${coords.longitude}`}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        {t("openMap")}
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    )}
                    {website && (
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href={website}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        {t("website")}
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        <Suspense fallback={<LoadingState label={loading("hotels")} />}>
          <RelatedProperties
            hotel={hotel}
            stay={initial}
            destination={destination}
          />
        </Suspense>
      </Container>
    </main>
  );
}
