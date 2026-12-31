import { connection } from "next/server";
import { GraphQLProvider } from "@/graphql/client/provider";
import { getServerGraphQLClient } from "@/graphql/client/server";
import type { Locale } from "@/i18n/locales";
import { CatalogLists } from "./catalog-lists";
import { loadCatalog } from "./load-catalog";

export async function CatalogPreview({ locale }: { locale: Locale }) {
  await connection();

  const catalog = await loadCatalog(
    await getServerGraphQLClient(),
    (operation, details) =>
      console.warn("BookNest catalog query failed", {
        locale,
        operation,
        ...details,
      }),
  );

  return (
    <GraphQLProvider locale={locale}>
      <CatalogLists initialData={catalog} />
    </GraphQLProvider>
  );
}
