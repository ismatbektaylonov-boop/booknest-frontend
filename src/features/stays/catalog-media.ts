import { getMediaOrigin } from "../../config/media.ts";
import credits from "./image-credits.json" with { type: "json" };

const segment = "[a-z0-9]+(?:-[a-z0-9]+)*";
const roomPath = new RegExp(
  `^/uploads/rooms/(${segment})/(${segment})/(${segment}\\.(?:jpe?g|png|webp|avif))$`,
);
const hotelPath = new RegExp(
  `^/uploads/hotels/(${segment})/(${segment}\\.(?:jpe?g|png|webp|avif))$`,
);

export type ImageAttribution = {
  source: string;
  license: string;
  licenseUrl: string;
  attribution: string;
  derivative?: boolean;
  hotelSlug: string;
  roomTypeSlug?: string;
};
const reviewedCredits: Record<string, ImageAttribution> = credits;

export type CatalogPhoto = {
  src: string;
  alt: string;
  credit: ImageAttribution;
};

export function catalogImage(
  reference: string,
  alt: string,
  mediaOrigin: string | undefined,
  hotelSlug: string,
  roomTypeSlug?: string,
) {
  const matches = (credit?: ImageAttribution): credit is ImageAttribution =>
    !!credit &&
    credit.hotelSlug === hotelSlug &&
    credit.roomTypeSlug === roomTypeSlug;

  const external = reviewedCredits[reference];
  if (reference.startsWith("https://") && matches(external)) {
    return { src: reference, alt, remote: true as const, credit: external };
  }

  if (!mediaOrigin) return undefined;
  const path = reference.startsWith(mediaOrigin + "/")
    ? reference.slice(mediaOrigin.length)
    : reference;
  const parts = (roomTypeSlug ? roomPath : hotelPath).exec(path);
  const credit = reviewedCredits[path];
  if (
    !parts ||
    parts[0] !== path ||
    parts[1] !== hotelSlug ||
    parts.slice(1).some((part) => part.length > 180) ||
    (roomTypeSlug && parts[2] !== roomTypeSlug) ||
    !matches(credit)
  )
    return undefined;
  return { src: mediaOrigin + path, alt, remote: true as const, credit };
}

export function catalogPhotos(
  images: { url: string; alt: string; isCover: boolean; sortOrder: number }[],
  origin: string | undefined,
  hotelSlug: string,
  roomTypeSlug?: string,
): CatalogPhoto[] {
  const photos = new Map<string, CatalogPhoto>();
  for (const image of [...images].sort(
    (a, b) =>
      Number(b.isCover) - Number(a.isCover) || a.sortOrder - b.sortOrder,
  )) {
    const photo = catalogImage(
      image.url,
      image.alt,
      origin,
      hotelSlug,
      roomTypeSlug,
    );
    if (photo && !photos.has(photo.src)) photos.set(photo.src, photo);
  }
  return [...photos.values()];
}

export function catalogMediaOrigin() {
  return getMediaOrigin(
    process.env.NEXT_PUBLIC_GRAPHQL_URL,
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL,
  );
}
