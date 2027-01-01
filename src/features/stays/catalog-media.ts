import { getMediaOrigin } from "../../config/media.ts";
import credits from "./image-credits.json" with { type: "json" };

const segment = "[a-z0-9]+(?:-[a-z0-9]+)*";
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
};
const reviewedCredits: Record<string, ImageAttribution> = credits;

function acceptedHotelPath(pathname: string) {
  const match = hotelPath.exec(pathname);
  return (
    !!match &&
    match[0] === pathname &&
    match[1].length <= 180 &&
    match[2].length <= 180
  );
}

export function catalogImage(
  reference: string,
  alt: string,
  mediaOrigin: string | undefined,
  hotelSlug: string,
) {
  if (
    reference.startsWith("https://") &&
    reviewedCredits[reference]?.hotelSlug === hotelSlug
  ) {
    return {
      src: reference,
      alt,
      remote: true as const,
      credit: reviewedCredits[reference],
    };
  }

  if (!mediaOrigin) return undefined;
  const path = reference.startsWith(mediaOrigin + "/")
    ? reference.slice(mediaOrigin.length)
    : reference;
  if (
    !acceptedHotelPath(path) ||
    reviewedCredits[path]?.hotelSlug !== hotelSlug
  )
    return undefined;
  return {
    src: mediaOrigin + path,
    alt,
    remote: true as const,
    credit: reviewedCredits[path],
  };
}

export function catalogMediaOrigin() {
  return getMediaOrigin(
    process.env.NEXT_PUBLIC_GRAPHQL_URL,
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL,
  );
}
