import type {
  SearchHotelsInput,
  SearchSort,
} from "@/graphql/generated/graphql";
import { currencyMinorUnits } from "./currencies.ts";
import {
  initialSearch,
  readSearch,
  searchInput,
  validateSearch,
  writeSearch,
  type SearchDraft,
} from "./search-params.ts";

export const sorts = [
  "NEWEST",
  "NAME_ASC",
  "NAME_DESC",
  "STARS_DESC",
  "PRICE_ASC",
  "PRICE_DESC",
] as const satisfies ReadonlyArray<`${SearchSort}`>;

export type SearchState = SearchDraft & {
  categoryIds: string[];
  hotelAmenityIds: string[];
  roomAmenityIds: string[];
  stars: string[];
  featured: string;
  currency: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
  page: string;
  pageSize: string;
};

const listKeys = [
  "categoryIds",
  "hotelAmenityIds",
  "roomAmenityIds",
  "stars",
] as const;
const singleKeys = [
  "featured",
  "currency",
  "minPrice",
  "maxPrice",
  "sort",
  "page",
  "pageSize",
] as const;

export const defaultSearch: SearchState = {
  ...initialSearch,
  categoryIds: [],
  hotelAmenityIds: [],
  roomAmenityIds: [],
  stars: [],
  featured: "",
  currency: "",
  minPrice: "",
  maxPrice: "",
  sort: "NEWEST",
  page: "1",
  pageSize: "12",
};

type QueryValues = Record<string, string | string[] | undefined>;

export function readSearchState(params: QueryValues) {
  const state = { ...defaultSearch, ...readSearch(params) };
  let malformed = false;
  for (const key of [...Object.keys(initialSearch), ...singleKeys]) {
    if (Array.isArray(params[key])) malformed = true;
  }
  for (const key of singleKeys) {
    if (typeof params[key] === "string") state[key] = params[key].trim();
  }
  for (const key of listKeys) {
    const value = params[key];
    state[key] = typeof value === "string" ? [value] : (value ?? []);
  }
  if (state.categoryId) {
    if (!state.categoryIds.includes(state.categoryId))
      state.categoryIds = [...state.categoryIds, state.categoryId];
    state.categoryId = "";
  }
  state.currency = state.currency.toUpperCase();
  return { state, malformed };
}

export function searchQuery(state: SearchState) {
  const params = writeSearch(state);
  for (const key of singleKeys) {
    if (state[key] !== defaultSearch[key] && state[key])
      params.set(key, state[key]);
  }
  for (const key of listKeys) {
    for (const value of state[key]) params.append(key, value);
  }
  return Object.fromEntries(
    Array.from(new Set(params.keys()), (key) => {
      const values = params.getAll(key);
      return [key, values.length === 1 ? values[0] : values];
    }),
  );
}

function validInt(value: string, min: number, max: number) {
  const amount = Number(value);
  return (
    /^\d+$/.test(value) &&
    Number.isSafeInteger(amount) &&
    amount >= min &&
    amount <= max
  );
}

function validList(
  values: string[],
  max: number,
  accepts: (value: string) => boolean,
) {
  return (
    values.length <= max &&
    values.every(accepts) &&
    new Set(values.map((value) => value.toLowerCase())).size === values.length
  );
}

const objectId = (value: string) => /^[a-f\d]{24}$/i.test(value);

export function sortsByPrice(sort: string) {
  return sort === "PRICE_ASC" || sort === "PRICE_DESC";
}

export function validateSearchState(state: SearchState, now = Date.now()) {
  const baseError = validateSearch(state, now);
  if (baseError) return baseError;
  if (
    !validList(state.categoryIds, 20, objectId) ||
    !validList(state.hotelAmenityIds, 20, objectId) ||
    !validList(state.roomAmenityIds, 20, objectId) ||
    !validList(state.stars, 5, (value) => /^[1-5]$/.test(value)) ||
    !["", "true", "false"].includes(state.featured) ||
    !sorts.some((sort) => sort === state.sort) ||
    !validInt(state.page, 1, 1000) ||
    !validInt(state.pageSize, 1, 50)
  )
    return "invalidFilters";

  if (state.currency && currencyMinorUnits(state.currency) === undefined)
    return "invalidCurrency";
  if (
    !state.currency &&
    (state.minPrice || state.maxPrice || sortsByPrice(state.sort))
  )
    return "currencyRequired";
  if (
    (state.minPrice && !validInt(state.minPrice, 1, Number.MAX_SAFE_INTEGER)) ||
    (state.maxPrice && !validInt(state.maxPrice, 1, Number.MAX_SAFE_INTEGER))
  )
    return "invalidPrice";
  if (
    state.minPrice &&
    state.maxPrice &&
    Number(state.minPrice) > Number(state.maxPrice)
  )
    return "priceOrder";
  return null;
}

export function searchVariables(state: SearchState): SearchHotelsInput {
  return {
    ...searchInput(state),
    ...(state.categoryIds.length ? { categoryIds: state.categoryIds } : {}),
    ...(state.hotelAmenityIds.length
      ? { hotelAmenityIds: state.hotelAmenityIds }
      : {}),
    ...(state.roomAmenityIds.length
      ? { roomAmenityIds: state.roomAmenityIds }
      : {}),
    ...(state.stars.length ? { stars: state.stars.map(Number) } : {}),
    ...(state.featured ? { featured: state.featured === "true" } : {}),
    ...(state.currency ? { currency: state.currency } : {}),
    ...(state.minPrice ? { minPrice: Number(state.minPrice) } : {}),
    ...(state.maxPrice ? { maxPrice: Number(state.maxPrice) } : {}),
    sort: state.sort as SearchSort,
    page: Number(state.page),
    pageSize: Number(state.pageSize),
  };
}

export function changeCurrency(
  state: SearchState,
  currency: string,
): SearchState {
  return {
    ...state,
    currency,
    minPrice: "",
    maxPrice: "",
    sort:
      !currency && sortsByPrice(state.sort) ? defaultSearch.sort : state.sort,
  };
}

function decimalSeparator(locale: string) {
  return (
    new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find(({ type }) => type === "decimal")?.value ?? "."
  );
}

export function minorPrice(input: string, currency: string, locale: string) {
  const amount = input.trim().replace(decimalSeparator(locale), ".");
  if (!amount) return "";
  const digits = currencyMinorUnits(currency);
  if (
    digits === undefined ||
    amount.length > 24 ||
    !/^\d+(\.\d+)?$/.test(amount)
  )
    return null;
  const [whole, fraction = ""] = amount.split(".");
  if (fraction.length > digits) return null;
  const minor = BigInt(whole + fraction.padEnd(digits, "0"));
  return minor >= BigInt(1) && minor <= BigInt(Number.MAX_SAFE_INTEGER)
    ? String(minor)
    : null;
}

export function priceInput(value: string, currency: string, locale: string) {
  if (!value || !validInt(value, 1, Number.MAX_SAFE_INTEGER)) return "";
  const digits = currencyMinorUnits(currency) ?? 0;
  if (!digits) return value;
  const amount = value.padStart(digits + 1, "0");
  const fraction = amount.slice(-digits).replace(/0+$/, "");
  return (
    amount.slice(0, -digits) +
    (fraction ? decimalSeparator(locale) + fraction : "")
  );
}
