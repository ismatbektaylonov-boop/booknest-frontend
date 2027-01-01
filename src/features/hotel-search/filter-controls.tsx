"use client";

import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  useId,
  useState,
  useTransition,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { SearchReferences } from "./search-references";
import {
  changeCurrency,
  minorPrice,
  priceInput,
  searchQuery,
  sorts,
  validateSearchState,
  type SearchState,
} from "./search-state";

export function SearchSelect({
  className,
  ...props
}: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "min-h-10 w-full min-w-0 rounded-sm border border-input bg-surface px-2.5 text-small text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

function FilterGroup({
  title,
  children,
  open,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="group border-t border-border py-3" open={open}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-1 text-label font-semibold text-primary [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 group-open:rotate-180"
        />
      </summary>
      <div className="grid gap-3 pt-2">{children}</div>
    </details>
  );
}

type FilterProps = { state: SearchState; references: SearchReferences };

export function FilterForm({
  state,
  references,
  onApply,
}: FilterProps & { onApply?: () => void }) {
  const t = useTranslations("SearchResults");
  const search = useTranslations("Search");
  const locale = useLocale();
  const router = useRouter();
  const id = useId();
  const [draft, setDraft] = useState(state);
  const [minimum, setMinimum] = useState(
    priceInput(state.minPrice, state.currency, locale),
  );
  const [maximum, setMaximum] = useState(
    priceInput(state.maxPrice, state.currency, locale),
  );
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const activeCountry = references.countries.find(
    ({ slug }) => slug === draft.countrySlug,
  );
  const activeCities = references.cities.filter(
    ({ countryId }) => countryId === activeCountry?.id,
  );

  function set<Key extends keyof SearchState>(
    key: Key,
    value: SearchState[Key],
  ) {
    setError("");
    setDraft((previous) => ({ ...previous, [key]: value }));
  }

  function options(
    key: "categoryIds" | "hotelAmenityIds" | "roomAmenityIds" | "stars",
    entries: { id: string; name: string }[],
  ) {
    return entries.map(({ id: value, name }) => {
      const checked = draft[key].includes(value);
      const inputId = id + key + value;
      return (
        <div key={value} className="flex items-start gap-2.5">
          <Checkbox
            id={inputId}
            checked={checked}
            onCheckedChange={() =>
              set(
                key,
                checked
                  ? draft[key].filter((item) => item !== value)
                  : [...draft[key], value],
              )
            }
          />
          <Label
            htmlFor={inputId}
            className="min-w-0 cursor-pointer wrap-break-word font-normal"
          >
            {name}
          </Label>
        </div>
      );
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const minPrice = minorPrice(minimum, draft.currency, locale);
    const maxPrice = minorPrice(maximum, draft.currency, locale);
    if (minPrice === null || maxPrice === null) {
      setError(t(draft.currency ? "invalidPrice" : "currencyRequired"));
      return;
    }
    const next = { ...draft, minPrice, maxPrice, page: "1" };
    const invalid = validateSearchState(next);
    if (invalid) {
      setError(
        invalid === "priceOrder" ||
          invalid === "currencyRequired" ||
          invalid === "invalidPrice" ||
          invalid === "invalidCurrency"
          ? t(invalid)
          : invalid === "destinationLimit"
            ? search(invalid, { max: 80 })
            : search("invalidFilters"),
      );
      return;
    }
    onApply?.();
    const query = searchQuery(next);
    if (JSON.stringify(query) !== JSON.stringify(searchQuery(state))) {
      startTransition(() =>
        router.push({ pathname: "/search", query }, { scroll: false }),
      );
    }
  }

  return (
    <form
      aria-label={t("filters")}
      onSubmit={submit}
      noValidate
      className="grid gap-0"
    >
      {references.incomplete && (
        <p className="mb-3 text-small text-muted-foreground">
          {t("filtersUnavailable")}
        </p>
      )}
      <div className="grid gap-1.5 pb-4">
        <Label htmlFor={id + "name"}>{t("hotelName")}</Label>
        <Input
          id={id + "name"}
          type="search"
          maxLength={80}
          value={draft.hotelName}
          onChange={(event) => {
            const hotelName = event.target.value;
            setDraft((old) => ({
              ...old,
              hotelName,
              destination:
                old.hotelName && old.destination === old.hotelName
                  ? ""
                  : old.destination,
            }));
            setError("");
          }}
        />
      </div>
      {references.countries.length > 0 && (
        <FilterGroup title={search("destination")}>
          <div className="grid gap-1.5">
            <Label htmlFor={id + "country"}>{t("country")}</Label>
            <SearchSelect
              id={id + "country"}
              value={draft.countrySlug}
              onChange={(event) => {
                const countrySlug = event.target.value;
                setDraft((old) => ({
                  ...old,
                  countrySlug,
                  citySlug: "",
                  destination:
                    references.countries.find(
                      (country) => country.slug === countrySlug,
                    )?.name ?? "",
                }));
              }}
            >
              <option value="">{t("anyCountry")}</option>
              {references.countries.map(({ id, slug, name }) => (
                <option key={id} value={slug}>
                  {name}
                </option>
              ))}
            </SearchSelect>
          </div>
          {activeCities.length > 0 && (
            <div className="grid gap-1.5">
              <Label htmlFor={id + "city"}>{t("city")}</Label>
              <SearchSelect
                id={id + "city"}
                value={draft.citySlug}
                onChange={(event) => {
                  const citySlug = event.target.value;
                  const destination =
                    activeCities.find((city) => city.slug === citySlug)?.name ??
                    activeCountry?.name ??
                    "";
                  setDraft((old) => ({ ...old, citySlug, destination }));
                }}
              >
                <option value="">{t("anyCity")}</option>
                {activeCities.map(({ slug, name }) => (
                  <option key={slug} value={slug}>
                    {name}
                  </option>
                ))}
              </SearchSelect>
            </div>
          )}
        </FilterGroup>
      )}
      {references.categories.length > 0 && (
        <FilterGroup title={t("category")} open>
          {options("categoryIds", references.categories)}
        </FilterGroup>
      )}
      <FilterGroup title={t("price")} open>
        <div className="grid gap-1.5">
          <Label htmlFor={id + "currency"}>{t("currency")}</Label>
          <SearchSelect
            id={id + "currency"}
            value={draft.currency}
            onChange={(event) => {
              const currency = event.target.value;
              setDraft((old) => changeCurrency(old, currency));
              setMinimum("");
              setMaximum("");
              setError("");
            }}
          >
            <option value="">{t("anyCurrency")}</option>
            {references.currencies.map(({ code, name }) => (
              <option key={code} value={code}>
                {code === name ? code : `${code} · ${name}`}
              </option>
            ))}
          </SearchSelect>
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-2">
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor={id + "min"}>{t("min")}</Label>
            <Input
              id={id + "min"}
              inputMode="decimal"
              maxLength={24}
              value={minimum}
              disabled={!draft.currency}
              onChange={(event) => {
                setMinimum(event.target.value);
                setError("");
              }}
            />
          </div>
          <div className="grid min-w-0 gap-1.5">
            <Label htmlFor={id + "max"}>{t("max")}</Label>
            <Input
              id={id + "max"}
              inputMode="decimal"
              maxLength={24}
              value={maximum}
              disabled={!draft.currency}
              onChange={(event) => {
                setMaximum(event.target.value);
                setError("");
              }}
            />
          </div>
        </div>
        {!draft.currency && (
          <p className="text-caption text-muted-foreground">
            {t("currencyRequired")}
          </p>
        )}
      </FilterGroup>
      <FilterGroup title={t("stars")} open={state.stars.length > 0}>
        {options(
          "stars",
          [5, 4, 3, 2, 1].map((count) => ({
            id: String(count),
            name: t("starOption", { count }),
          })),
        )}
      </FilterGroup>
      {references.amenities.length > 0 && (
        <>
          <FilterGroup
            title={t("hotelAmenities")}
            open={state.hotelAmenityIds.length > 0}
          >
            {options("hotelAmenityIds", references.amenities)}
          </FilterGroup>
          <FilterGroup
            title={t("roomAmenities")}
            open={state.roomAmenityIds.length > 0}
          >
            {options("roomAmenityIds", references.amenities)}
          </FilterGroup>
        </>
      )}
      <div className="grid gap-1.5 border-t border-border pt-3">
        <Label htmlFor={id + "featured"}>{t("featured")}</Label>
        <SearchSelect
          id={id + "featured"}
          value={draft.featured}
          onChange={(event) => set("featured", event.target.value)}
        >
          <option value="">{t("allStays")}</option>
          <option value="true">{t("featuredOnly")}</option>
          <option value="false">{t("otherStays")}</option>
        </SearchSelect>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-small text-destructive">
          {error}
        </p>
      )}
      <Button className="mt-4 w-full" type="submit" disabled={pending}>
        {t("apply")}
      </Button>
    </form>
  );
}

export function FilterDrawer(props: FilterProps) {
  const t = useTranslations("SearchResults");
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="w-fit lg:hidden">
          <SlidersHorizontal aria-hidden="true" /> {t("filters")}
        </Button>
      </SheetTrigger>
      <SheetContent closeLabel={t("closeFilters")}>
        <SheetTitle className="pe-8">{t("filters")}</SheetTitle>
        <SheetDescription className="mt-1 mb-4">
          {t("drawerDescription")}
        </SheetDescription>
        <FilterForm {...props} onApply={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export function SearchSortControl({ state }: { state: SearchState }) {
  const t = useTranslations("SearchResults");
  const router = useRouter();
  const id = useId();
  const [pending, startTransition] = useTransition();
  const priceSort = state.sort === "PRICE_ASC" || state.sort === "PRICE_DESC";
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 sm:flex-none">
      <Label htmlFor={id} className="shrink-0 font-semibold">
        {t("sort")}
      </Label>
      <SearchSelect
        id={id}
        disabled={pending}
        value={state.sort}
        onChange={(event) => {
          const sort = event.target.value;
          if (sort !== state.sort)
            startTransition(() =>
              router.push(
                {
                  pathname: "/search",
                  query: searchQuery({ ...state, sort, page: "1" }),
                },
                { scroll: false },
              ),
            );
        }}
      >
        {sorts.map((option) => (
          <option
            key={option}
            value={option}
            disabled={
              !state.currency &&
              (option === "PRICE_ASC" || option === "PRICE_DESC") &&
              !priceSort
            }
          >
            {t(`sorts.${option}`)}
          </option>
        ))}
      </SearchSelect>
    </div>
  );
}
