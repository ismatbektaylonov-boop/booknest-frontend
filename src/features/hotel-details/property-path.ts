export function isPropertySlug(slug: string) {
  return (
    slug.length <= 180 &&
    /^[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:-[\p{L}\p{N}][\p{L}\p{N}\p{M}]*)*$/u.test(
      slug,
    )
  );
}

export function propertyPath(slug: string) {
  return `/hotels/${encodeURIComponent(slug)}`;
}

export function hotelCoordinates(
  location?: { type: string; coordinates: number[] } | null,
) {
  if (location?.type !== "Point" || location.coordinates.length !== 2)
    return undefined;
  const [longitude, latitude] = location.coordinates;
  if (
    !Number.isFinite(longitude) ||
    Math.abs(longitude) > 180 ||
    !Number.isFinite(latitude) ||
    Math.abs(latitude) > 90
  )
    return undefined;
  return { latitude, longitude };
}

export function officialWebsite(value?: string | null) {
  const url = value && /^https?:\/\//i.test(value) ? URL.parse(value) : null;
  return url && !url.username && !url.password ? url.href : undefined;
}
