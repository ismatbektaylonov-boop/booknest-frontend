import type {
  CheckRoomAvailabilityInput,
  CheckRoomAvailabilityQuery,
} from "@/graphql/generated/graphql";
import { currencyMinorUnits } from "../hotel-search/currencies.ts";
import { initialSearch, validateStay } from "../hotel-search/search-params.ts";
import { isPropertySlug } from "./property-path.ts";

export const stayFields = [
  "checkIn",
  "checkOut",
  "adults",
  "children",
  "rooms",
] as const;
export type StayField = (typeof stayFields)[number];
export type StayDraft = Pick<typeof initialSearch, StayField> & {
  currency: string;
};

export function stayDraft(values: Partial<StayDraft>): StayDraft {
  return {
    checkIn: values.checkIn ?? initialSearch.checkIn,
    checkOut: values.checkOut ?? initialSearch.checkOut,
    adults: values.adults ?? initialSearch.adults,
    children: values.children ?? initialSearch.children,
    rooms: values.rooms ?? initialSearch.rooms,
    currency: values.currency ?? "",
  };
}

export function readStay(
  params: Record<string, string | string[] | undefined>,
) {
  const fields = [...stayFields, "currency"] as const;
  const values = Object.fromEntries(
    fields.flatMap((field) =>
      typeof params[field] === "string" ? [[field, params[field]]] : [],
    ),
  );
  return {
    draft: stayDraft(values),
    malformed: fields.some((field) => Array.isArray(params[field])),
  };
}

export function stayQuery(values: Partial<StayDraft>) {
  const draft = stayDraft(values);
  return Object.fromEntries([
    ...stayFields
      .filter((field) => draft[field] !== initialSearch[field])
      .map((field) => [field, draft[field]]),
    ...(draft.currency ? [["currency", draft.currency]] : []),
  ]);
}

export function validateRoomStay(
  draft: StayDraft,
  timezone?: string | null,
  now = Date.now(),
) {
  const problem = validateStay(draft, now, timezone, true);
  if (problem) return problem;
  return draft.currency && currencyMinorUnits(draft.currency) === undefined
    ? "invalidCurrency"
    : null;
}

export function stayVariables(draft: StayDraft, hotelSlug: string) {
  return {
    hotelSlug,
    checkIn: draft.checkIn,
    checkOut: draft.checkOut,
    adults: Number(draft.adults),
    children: Number(draft.children),
    rooms: Number(draft.rooms),
    ...(draft.currency ? { currency: draft.currency } : {}),
  };
}

type Quote = CheckRoomAvailabilityQuery["checkRoomAvailability"];

export function validMinorPrice(
  price: number | null | undefined,
): price is number {
  return typeof price === "number" && Number.isSafeInteger(price) && price >= 1;
}

export function checkoutSelection(
  input: CheckRoomAvailabilityInput,
  quote: Quote,
  timezone?: string | null,
) {
  const draft = stayDraft({
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    adults: String(input.adults),
    children: String(input.children ?? 0),
    rooms: String(input.rooms ?? 1),
    currency: input.currency ?? "",
  });
  if (
    validateRoomStay(draft, timezone) ||
    !isPropertySlug(input.hotelSlug) ||
    !isPropertySlug(input.roomTypeSlug) ||
    !quote.available ||
    quote.checkIn !== input.checkIn ||
    quote.checkOut !== input.checkOut ||
    quote.rooms !== Number(draft.rooms) ||
    quote.nights !==
      (Date.parse(input.checkOut) - Date.parse(input.checkIn)) / 86_400_000 ||
    (input.currency && quote.currency !== input.currency) ||
    !validMinorPrice(quote.nightlyPrice) ||
    !validMinorPrice(quote.estimatedTotalPrice)
  )
    return undefined;

  const precision = currencyMinorUnits(quote.currency);
  if (precision === undefined) return undefined;
  return {
    hotelSlug: input.hotelSlug,
    roomTypeSlug: input.roomTypeSlug,
    checkIn: quote.checkIn,
    checkOut: quote.checkOut,
    adults: Number(draft.adults),
    children: Number(draft.children),
    rooms: quote.rooms,
    nights: quote.nights,
    currency: quote.currency,
    currencyMinorUnits: precision,
    nightlyPrice: quote.nightlyPrice,
    estimatedTotalPrice: quote.estimatedTotalPrice,
    isDemo: quote.isDemo,
  };
}

export type CheckoutSelection = NonNullable<
  ReturnType<typeof checkoutSelection>
>;
