"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "@/i18n/navigation";
import {
  DestinationInput,
  type DestinationSuggestion,
} from "./destination-input";
import {
  DESTINATION_LIMIT,
  STAY_LIMIT,
  validateSearch,
  writeSearch,
  type SearchDraft,
} from "./search-params";

import { searchQuery, type SearchState } from "./search-state";
import { StayFields } from "./stay-fields";

export function HotelSearch({
  initial,
  tone,
  results,
}: {
  initial: SearchDraft;
  tone?: "hero";
  results?: SearchState;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [submitting, startTransition] = useTransition();
  const t = useTranslations("Search");
  const id = useId();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<ReturnType<typeof validateSearch>>(null);
  const errorId = error ? id + "-error" : undefined;
  const dateError =
    error &&
    ["datePair", "invalidDates", "pastDate", "dateOrder", "stayLimit"].includes(
      error,
    );
  const guestError = error === "guestLimit" || error === "adultsPerRoom";

  function change(next: SearchDraft) {
    setDraft(next);
    setError(null);

    if (results) return;
    const url = new URL(window.location.href);
    writeSearch(next, url.searchParams);
    if (url.href !== window.location.href) {
      window.history.replaceState(null, "", url);
    }
  }

  function choose(item: DestinationSuggestion) {
    change({
      ...draft,
      destination: item.name,
      countrySlug:
        item.kind === "country"
          ? item.slug
          : item.kind === "city"
            ? (item.countrySlug ?? "")
            : "",
      citySlug: item.kind === "city" && item.countrySlug ? item.slug : "",
      hotelName:
        item.kind === "hotel"
          ? item.name
          : draft.hotelName === draft.destination
            ? ""
            : draft.hotelName,
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextError = validateSearch(draft);
    setError(nextError);
    if (nextError) {
      const field =
        nextError === "destinationLimit" || nextError === "invalidFilters"
          ? "destination"
          : nextError === "guestLimit" || nextError === "adultsPerRoom"
            ? "adults"
            : draft.checkIn && nextError !== "pastDate"
              ? "checkOut"
              : "checkIn";
      const input = event.currentTarget.elements.namedItem(field);
      if (input instanceof HTMLElement) input.focus();
      return;
    }

    startTransition(() => {
      if (results && pathname === "/search") {
        const query = searchQuery({ ...results, ...draft, page: "1" });
        if (JSON.stringify(query) !== JSON.stringify(searchQuery(results))) {
          router.push({ pathname: "/search", query });
        }
      } else {
        router.push({
          pathname: "/search",
          query: Object.fromEntries(writeSearch(draft)),
        });
      }
    });
  }

  return (
    <form
      aria-label={t("title")}
      noValidate
      onSubmit={submit}
      className="rounded-lg border border-border bg-surface p-3.5 text-foreground sm:p-4 lg:p-3.5"
    >
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2 sm:items-end lg:grid-cols-[minmax(10rem,1.6fr)_minmax(0,1.55fr)_minmax(0,1.38fr)_auto] lg:items-end">
        <div className="min-w-0 border-b border-border lg:border-e lg:border-b-0 lg:pe-3">
          <DestinationInput
            value={draft.destination}
            onChange={(value) =>
              change({
                ...draft,
                destination: value,
                countrySlug: "",
                citySlug: "",
                hotelName:
                  draft.hotelName === draft.destination ? "" : draft.hotelName,
              })
            }
            onSelect={choose}
            invalid={error === "destinationLimit" || error === "invalidFilters"}
            describedBy={
              error === "destinationLimit" || error === "invalidFilters"
                ? errorId
                : undefined
            }
            tone={tone}
          />
        </div>
        <StayFields
          draft={draft}
          onChange={(key, value) => change({ ...draft, [key]: value })}
          dateError={!!dateError}
          guestError={guestError}
          errorId={errorId}
        />
        <Button type="submit" size="lg" className="w-full rounded-sm lg:w-auto">
          {!submitting && <Search aria-hidden="true" />}
          {t("action")}
        </Button>
      </div>
      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-3 text-start text-small text-destructive"
        >
          {error === "stayLimit"
            ? t(error, { max: STAY_LIMIT })
            : error === "destinationLimit"
              ? t(error, { max: DESTINATION_LIMIT })
              : t(error)}
        </p>
      )}
    </form>
  );
}
