export function validateGraphQLUrl(value: string | undefined): void {
  const url = value && /^https?:\/\//i.test(value) ? URL.parse(value) : null;

  if (
    !url ||
    url.username ||
    url.password ||
    value?.includes("?") ||
    value?.includes("#")
  ) {
    throw new Error(
      "Set NEXT_PUBLIC_GRAPHQL_URL to an absolute HTTP(S) endpoint without credentials, a query, or a fragment.",
    );
  }
}
