export function getMediaOrigin(
  graphql: string | undefined,
  configured: string | undefined,
) {
  const url = URL.parse(configured ?? graphql ?? "");
  if (
    !url ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (configured !== undefined && url.pathname !== "/") ||
    (url.protocol !== "https:" &&
      !(
        url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
      ))
  ) {
    if (configured !== undefined)
      throw new Error(
        "Set NEXT_PUBLIC_MEDIA_BASE_URL to an HTTPS origin or a local loopback origin.",
      );
    return undefined;
  }
  return url.origin;
}
