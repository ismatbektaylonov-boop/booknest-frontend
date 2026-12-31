import { HttpLink, type ApolloClient } from "@apollo/client";
import type { Locale } from "@/i18n/locales";

export const queryDefaults: ApolloClient.DefaultOptions = {
  query: { fetchPolicy: "no-cache" },
  watchQuery: { fetchPolicy: "no-cache" },
};

export function createPublicGraphQLLink(locale: Locale) {
  return new HttpLink({
    uri: process.env.NEXT_PUBLIC_GRAPHQL_URL,
    credentials: "omit",
    headers: { "Accept-Language": locale },
    fetchOptions: { cache: "no-store", redirect: "error" },
    fetch(input, options) {
      const deadline = AbortSignal.timeout(8000);
      const signal = options?.signal
        ? AbortSignal.any([options.signal, deadline])
        : deadline;
      return fetch(input, { ...options, signal });
    },
  });
}
