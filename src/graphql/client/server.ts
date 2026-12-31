import {
  ApolloClient,
  InMemoryCache,
  registerApolloClient,
} from "@apollo/client-integration-nextjs";
import { getLocale } from "next-intl/server";
import { createPublicGraphQLLink, queryDefaults } from "./transport";

export const { getClient: getServerGraphQLClient } = registerApolloClient(
  async () => {
    const locale = await getLocale();

    return new ApolloClient({
      cache: new InMemoryCache(),
      link: createPublicGraphQLLink(locale),
      defaultOptions: queryDefaults,
    });
  },
);
