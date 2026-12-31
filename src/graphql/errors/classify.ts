import {
  CombinedGraphQLErrors,
  ServerError,
  ServerParseError,
} from "@apollo/client/errors";

const graphQLCodeMessages = {
  BAD_REQUEST: "validation",
  BAD_USER_INPUT: "validation",
  GRAPHQL_PARSE_FAILED: "validation",
  GRAPHQL_VALIDATION_FAILED: "validation",
  UNAUTHENTICATED: "unauthorized",
  FORBIDDEN: "forbidden",
  NOT_FOUND: "notFound",
  CONFLICT: "conflict",
  TOO_MANY_REQUESTS: "rateLimited",
  SERVICE_UNAVAILABLE: "unavailable",
  INTERNAL_SERVER_ERROR: "application",
} as const;

export type GraphQLErrorMessage =
  (typeof graphQLCodeMessages)[keyof typeof graphQLCodeMessages] | "network";

export type GraphQLErrorDetails = {
  messageKey: GraphQLErrorMessage;
  codes?: string[];
  status?: number;
};

const statusMessages: Partial<Record<number, GraphQLErrorMessage>> = {
  400: "validation",
  401: "unauthorized",
  403: "forbidden",
  404: "notFound",
  408: "unavailable",
  409: "conflict",
  429: "rateLimited",
};

function messageForCode(code: string) {
  return Object.hasOwn(graphQLCodeMessages, code)
    ? graphQLCodeMessages[code as keyof typeof graphQLCodeMessages]
    : undefined;
}

export function classifyGraphQLError(error: unknown): GraphQLErrorDetails {
  if (CombinedGraphQLErrors.is(error)) {
    const codes = error.errors.flatMap(({ extensions }) => {
      const code = extensions?.code;
      return typeof code === "string" && /^[A-Z][A-Z0-9_]{0,63}$/.test(code)
        ? [code]
        : [];
    });

    return {
      messageKey: codes.map(messageForCode).find(Boolean) ?? "application",
      codes,
    };
  }

  if (ServerError.is(error) || ServerParseError.is(error)) {
    const status = error.statusCode;
    return {
      messageKey:
        statusMessages[status] ??
        (status >= 500 ? "unavailable" : "application"),
      status,
    };
  }

  if (
    error instanceof Error &&
    ["TimeoutError", "AbortError"].includes(error.name)
  ) {
    return { messageKey: "unavailable" };
  }

  return { messageKey: error instanceof TypeError ? "network" : "application" };
}
