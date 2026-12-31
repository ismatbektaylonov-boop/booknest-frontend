import type { ApolloClient } from "@apollo/client";
import {
  classifyGraphQLError,
  type GraphQLErrorDetails,
  type GraphQLErrorMessage,
} from "@/graphql/errors/classify";
import {
  GetCategoriesDocument,
  GetCountriesDocument,
} from "@/graphql/generated/graphql";

export type CatalogResult<T> = { items: T[] } | { error: GraphQLErrorMessage };

type Report = (operation: string, details: GraphQLErrorDetails) => void;

async function readList<T>(
  operation: string,
  request: Promise<T[] | undefined>,
  report?: Report,
): Promise<CatalogResult<T>> {
  try {
    const items = await request;
    if (!items) throw new Error("GraphQL response contained no list.");
    return { items };
  } catch (error) {
    const details = classifyGraphQLError(error);
    report?.(operation, details);
    return { error: details.messageKey };
  }
}

export async function loadCatalog(client: ApolloClient, report?: Report) {
  const variables = { input: { page: 1, pageSize: 6 } };
  const [countries, categories] = await Promise.all([
    readList(
      "GetCountries",
      client
        .query({ query: GetCountriesDocument, variables })
        .then(({ data }) => data?.getCountries.items),
      report,
    ),
    readList(
      "GetCategories",
      client
        .query({ query: GetCategoriesDocument, variables })
        .then(({ data }) => data?.getCategories.items),
      report,
    ),
  ]);

  return { countries, categories };
}

export type CatalogData = Awaited<ReturnType<typeof loadCatalog>>;
