"use client";

import { useApolloClient } from "@apollo/client/react";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ResponsiveGrid } from "@/components/layout/primitives";
import { EmptyState, ErrorState } from "@/components/layout/states";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  loadCatalog,
  type CatalogData,
  type CatalogResult,
} from "./load-catalog";

type NamedItem = { _id: string; name: string };

function CatalogList({
  title,
  result,
  emptyDescription,
}: {
  title: string;
  result: CatalogResult<NamedItem>;
  emptyDescription: string;
}) {
  const empty = useTranslations("Empty");
  const errors = useTranslations("Errors");

  return (
    <div className="grid min-w-0 content-start gap-3">
      <h3 className="font-display text-h4 text-primary">{title}</h3>
      {"error" in result ? (
        <ErrorState
          title={errors("catalogTitle")}
          description={errors(result.error)}
        />
      ) : result.items.length === 0 ? (
        <EmptyState
          title={empty("catalogTitle")}
          description={emptyDescription}
        />
      ) : (
        <Card>
          <CardContent>
            <ul className="divide-y divide-border" aria-label={title}>
              {result.items.map(({ _id, name }) => (
                <li
                  key={_id}
                  className="wrap-break-word py-2 first:pt-0 last:pb-0"
                >
                  {name}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function CatalogLists({ initialData }: { initialData: CatalogData }) {
  const client = useApolloClient();
  const common = useTranslations("Common");
  const empty = useTranslations("Empty");
  const destinations = useTranslations("Destinations");
  const homepage = useTranslations("Homepage");
  const [refreshed, setRefreshed] = useState<CatalogData>();
  const [loading, setLoading] = useState(false);
  const { countries, categories } = refreshed ?? initialData;
  const hasError = "error" in countries || "error" in categories;

  async function refresh() {
    setLoading(true);
    try {
      setRefreshed(await loadCatalog(client));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex justify-end">
        <Button variant="outline" loading={loading} onClick={refresh}>
          {!loading && <RefreshCw aria-hidden="true" />}
          {common(hasError ? "retry" : "refresh")}
        </Button>
      </div>
      <ResponsiveGrid columns={2} aria-busy={loading} aria-live="polite">
        <CatalogList
          title={destinations("countries")}
          result={
            "items" in countries
              ? {
                  items: countries.items.map(({ _id, countryName }) => ({
                    _id,
                    name: countryName,
                  })),
                }
              : countries
          }
          emptyDescription={empty("countries")}
        />
        <CatalogList
          title={homepage("categories")}
          result={
            "items" in categories
              ? {
                  items: categories.items.map(({ _id, categoryName }) => ({
                    _id,
                    name: categoryName,
                  })),
                }
              : categories
          }
          emptyDescription={empty("categories")}
        />
      </ResponsiveGrid>
    </div>
  );
}
