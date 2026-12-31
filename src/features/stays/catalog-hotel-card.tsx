import { getTranslations } from "next-intl/server";
import type { CatalogHotelFragment } from "@/graphql/generated/graphql";
import { HotelCard } from "./cards";
import type { HotelStarRating } from "./indicators";

function verifiedImage(hotel: CatalogHotelFragment) {
  const candidates = [...hotel.hotelImages].sort(
    (a, b) =>
      Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder,
  );
  for (const image of candidates) {
    const url = URL.parse(image.url);
    if (url?.protocol === "https:" && !url.username && !url.password) {
      return { src: url.href, alt: image.alt, remote: true };
    }
  }
}

function isStarRating(stars: number): stars is HotelStarRating {
  return Number.isInteger(stars) && stars >= 1 && stars <= 5;
}

export async function CatalogHotelCard({
  hotel,
  location,
}: {
  hotel: CatalogHotelFragment;
  location?: string;
}) {
  const t = await getTranslations("Hotels");

  return (
    <HotelCard
      name={hotel.hotelName}
      location={location}
      image={verifiedImage(hotel)}
      rating={
        isStarRating(hotel.hotelStars)
          ? {
              stars: hotel.hotelStars,
              label: t("stars", { count: hotel.hotelStars }),
            }
          : undefined
      }
    />
  );
}
