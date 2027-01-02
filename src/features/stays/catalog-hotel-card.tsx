import { Link } from "@/i18n/navigation";
import { HomepagePropertyLink } from "./homepage-property-link";
import { Badge } from "@/components/ui/badge";
import type {
  CatalogHotelFragment,
  SearchHotelsQuery,
} from "@/graphql/generated/graphql";
import { getLocale, getTranslations } from "next-intl/server";
import { HotelCard } from "./cards";
import { catalogPhotos, catalogMediaOrigin } from "./catalog-media";
import {
  isPropertySlug,
  propertyPath,
} from "@/features/hotel-details/property-path";
import {
  stayQuery,
  type StayDraft,
} from "@/features/hotel-details/stay-selection";
import type { HotelStarRating } from "./indicators";
import { PriceDisplay } from "./price-display";

type HotelResult = SearchHotelsQuery["searchHotels"]["items"][number];

function isStarRating(stars: number): stars is HotelStarRating {
  return Number.isInteger(stars) && stars >= 1 && stars <= 5;
}

function validPrice(price: number | null | undefined): price is number {
  return typeof price === "number" && Number.isSafeInteger(price) && price >= 0;
}

export async function CatalogHotelCard({
  hotel,
  location,
  searchResult,
  stay,
  useHomepageDraft,
}: {
  hotel: CatalogHotelFragment;
  location?: string;
  stay?: Partial<StayDraft>;
  useHomepageDraft?: boolean;
  searchResult?: Pick<HotelResult, "category" | "amenities" | "offers"> & {
    currency: string;
    dateAware: boolean;
    eager?: boolean;
  };
}) {
  const [t, labels, locale] = await Promise.all([
    getTranslations("Hotels"),
    getTranslations("SearchResults"),
    getLocale(),
  ]);

  // The backend orders eligible offers. Keep that order and never rank values across currencies.
  const offer = searchResult?.offers.find(
    (row) => !searchResult.currency || row.currency === searchResult.currency,
  );
  const priced =
    offer &&
    validPrice(offer.nightlyPrice) &&
    /^[A-Z]{3}$/.test(offer.currency) &&
    Number.isInteger(offer.currencyMinorUnits) &&
    offer.currencyMinorUnits >= 0 &&
    offer.currencyMinorUnits <= 20;
  const amenities = searchResult?.amenities ?? [];
  const visibleAmenities = amenities.slice(0, 3);

  return (
    <HotelCard
      heading={searchResult ? "h2" : undefined}
      name={hotel.hotelName}
      location={location}
      image={
        catalogPhotos(
          hotel.hotelImages,
          catalogMediaOrigin(),
          hotel.hotelSlug,
        )[0]
      }
      nameLink={
        isPropertySlug(hotel.hotelSlug) ? (
          useHomepageDraft ? (
            <HomepagePropertyLink
              pathname={propertyPath(hotel.hotelSlug)}
              name={hotel.hotelName}
            />
          ) : (
            <Link
              href={{
                pathname: propertyPath(hotel.hotelSlug),
                query: stayQuery(stay ?? {}),
              }}
              prefetch={false}
              className="underline-offset-4 hover:underline"
            >
              {hotel.hotelName}
            </Link>
          )
        ) : undefined
      }
      category={searchResult?.category.categoryName}
      catalogMedia={{
        fallback: searchResult ? labels("noImage") : undefined,
        creditLabel: labels("imageCredit"),
        derivativeLabel: labels("imageDerivative"),
        eager: searchResult?.eager,
      }}
      rating={
        isStarRating(hotel.hotelStars)
          ? {
              stars: hotel.hotelStars,
              label: t("stars", { count: hotel.hotelStars }),
            }
          : undefined
      }
      amenitySummary={
        visibleAmenities.length ? (
          <ul
            aria-label={t("amenities")}
            className="flex flex-wrap gap-x-3 gap-y-1 text-caption text-muted-foreground"
          >
            {visibleAmenities.map(({ _id, amenityName }) => (
              <li key={_id} className="wrap-break-word">
                {amenityName}
              </li>
            ))}
            {amenities.length > visibleAmenities.length && (
              <li>
                {labels("moreAmenities", {
                  count: amenities.length - visibleAmenities.length,
                })}
              </li>
            )}
          </ul>
        ) : undefined
      }
      offer={
        searchResult && (
          <div className="grid gap-1 text-small">
            {offer?.roomType.isDemo && (
              <Badge variant="warning" className="w-fit">
                {labels("demo")}
              </Badge>
            )}
            {offer && priced ? (
              <>
                <PriceDisplay
                  amountMinor={offer.nightlyPrice}
                  currency={offer.currency}
                  currencyMinorUnits={offer.currencyMinorUnits}
                  locale={locale}
                  unitLabel={labels("nightly")}
                />
                {searchResult.dateAware &&
                  validPrice(offer.estimatedTotalPrice) && (
                    <PriceDisplay
                      amountMinor={offer.estimatedTotalPrice}
                      currency={offer.currency}
                      currencyMinorUnits={offer.currencyMinorUnits}
                      locale={locale}
                      unitLabel={labels("total")}
                    />
                  )}
              </>
            ) : (
              <p className="text-muted-foreground">
                {labels("priceUnavailable")}
              </p>
            )}
          </div>
        )
      }
    />
  );
}
