"use client";

import { useApolloClient } from "@apollo/client/react";
import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GetSearchSuggestionsDocument } from "@/graphql/generated/graphql";
import { DESTINATION_LIMIT } from "./search-params";

export type DestinationSuggestion = {
  kind: "country" | "city" | "hotel";
  _id: string;
  countrySlug?: string | null;
  slug: string;
  name: string;
};

type Result = {
  term: string;
  items: DestinationSuggestion[];
  failed?: boolean;
};

const kindLabels = {
  country: "countrySuggestion",
  city: "citySuggestion",
  hotel: "hotelSuggestion",
} as const;

export function DestinationInput({
  value,
  onChange,
  onSelect,
  invalid,
  describedBy,
  tone,
}: {
  value: string;
  onChange: (value: string) => void;
  onSelect: (item: DestinationSuggestion) => void;
  invalid?: boolean;
  describedBy?: string;
  tone?: "hero";
}) {
  const client = useApolloClient();
  const t = useTranslations("Search");
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(-1);
  const [result, setResult] = useState<Result>();
  const term = value.trim();
  const open = expanded && term.length >= 2;
  const visible = open && result?.term === term ? result : undefined;
  const items = visible?.items ?? [];

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await client.query({
          query: GetSearchSuggestionsDocument,
          variables: { input: { search: term, limit: 4 } },
          context: {
            fetchOptions: { signal: controller.signal },
            queryDeduplication: false,
          },
        });
        const suggestions = data?.getSearchSuggestions;
        if (!suggestions) throw new Error("No suggestions payload");
        if (controller.signal.aborted) return;
        setResult({
          term,
          items: [
            ...suggestions.countries.map((item) => ({
              ...item,
              kind: "country" as const,
            })),
            ...suggestions.cities.map((item) => ({
              ...item,
              kind: "city" as const,
            })),
            ...suggestions.hotels.map((item) => ({
              ...item,
              kind: "hotel" as const,
            })),
          ],
        });
        setActive(-1);
      } catch {
        if (!controller.signal.aborted)
          setResult({ term, items: [], failed: true });
      }
    }, 280);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [client, open, term]);

  function choose(item: DestinationSuggestion) {
    onSelect(item);
    setExpanded(false);
    setActive(-1);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (open && event.key === "Escape") {
      event.preventDefault();
      setExpanded(false);
      setActive(-1);
    } else if (!open && term.length >= 2 && event.key === "ArrowDown") {
      event.preventDefault();
      setExpanded(true);
    } else if (
      items.length &&
      (event.key === "ArrowDown" || event.key === "ArrowUp")
    ) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next =
        active < 0 && step < 0
          ? items.length - 1
          : (active + step + items.length) % items.length;
      setActive(next);
      document
        .getElementById(id + "-option-" + next)
        ?.scrollIntoView({ block: "nearest" });
    } else if (open && event.key === "Enter" && items[active]) {
      event.preventDefault();
      choose(items[active]);
    }
  }

  return (
    <div className="relative grid min-w-0 content-start gap-1">
      <Label htmlFor={id}>{t("destination")}</Label>
      <div className="relative">
        <MapPin
          aria-hidden="true"
          className="pointer-events-none absolute start-0.5 top-1/2 size-4 -translate-y-1/2 text-primary"
        />
        <Input
          id={id}
          name="destination"
          value={value}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={id + "-options"}
          aria-activedescendant={
            open && items[active] ? id + "-option-" + active : undefined
          }
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          autoComplete="off"
          maxLength={DESTINATION_LIMIT}
          placeholder={t("destinationPlaceholder")}
          className="border-transparent bg-transparent ps-6!"
          onFocus={() => setExpanded(true)}
          onBlur={() => {
            setExpanded(false);
            setActive(-1);
          }}
          onChange={(event) => {
            setExpanded(true);
            setActive(-1);
            onChange(event.target.value);
          }}
          onKeyDown={handleKey}
        />
      </div>
      <div
        hidden={!open}
        className={`absolute z-30 w-[max(100%,15rem)] max-w-[calc(100vw-3rem)] rounded-md border border-border bg-surface text-foreground shadow-sm ${tone === "hero" ? "bottom-full mb-2" : "top-full mt-2"}`}
      >
        <ul
          id={id + "-options"}
          role="listbox"
          aria-label={t("suggestions")}
          className="max-h-52 overflow-auto"
        >
          {items.map((item, index) => (
            <li
              key={item.kind + item._id}
              id={id + "-option-" + index}
              role="option"
              aria-selected={active === index}
              className="flex min-h-10 cursor-pointer items-center justify-between gap-3 px-3 py-2 text-small hover:bg-secondary aria-selected:bg-secondary"
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(item)}
            >
              <span className="wrap-break-word">{item.name}</span>
              <span className="text-caption text-muted-foreground">
                {t(kindLabels[item.kind])}
              </span>
            </li>
          ))}
        </ul>
        {items.length === 0 && open && (
          <p
            role="status"
            className="px-3 py-2 text-small text-muted-foreground"
          >
            {t(
              !visible
                ? "suggestionsLoading"
                : visible.failed
                  ? "suggestionsError"
                  : "suggestionsEmpty",
            )}
          </p>
        )}
      </div>
    </div>
  );
}
