"use client";

import { ApolloClient, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { useState, type ReactNode } from "react";
import type { Locale } from "@/i18n/locales";
import { createPublicGraphQLLink, queryDefaults } from "./transport";

type Props = { locale: Locale; children: ReactNode };

function LocaleClient({ locale, children }: Props) {
  const [client] = useState(
    () =>
      new ApolloClient({
        cache: new InMemoryCache(),
        link: createPublicGraphQLLink(locale),
        defaultOptions: queryDefaults,
      }),
  );

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}

export function GraphQLProvider({ locale, children }: Props) {
  return (
    <LocaleClient key={locale} locale={locale}>
      {children}
    </LocaleClient>
  );
}
