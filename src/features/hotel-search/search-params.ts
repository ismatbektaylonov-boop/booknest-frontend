import type { SearchHotelsInput } from "@/graphql/generated/graphql";

const fields = [
  "destination",
  "checkIn",
  "checkOut",
  "adults",
  "children",
  "rooms",
  "countrySlug",
  "citySlug",
  "hotelName",
  "categoryId",
] as const;

type Field = (typeof fields)[number];
export type SearchDraft = Record<Field, string>;

export const DESTINATION_LIMIT = 80;
export const STAY_LIMIT = 30;

export const initialSearch: SearchDraft = {
  destination: "",
  checkIn: "",
  checkOut: "",
  adults: "2",
  children: "0",
  rooms: "1",
  countrySlug: "",
  citySlug: "",
  hotelName: "",
  categoryId: "",
};

export function readSearch(
  params: Record<string, string | string[] | undefined>,
): SearchDraft {
  const result = { ...initialSearch };
  for (const field of fields) {
    const value = params[field];
    if (typeof value === "string") result[field] = value;
  }
  return result;
}

export function writeSearch(
  draft: SearchDraft,
  params = new URLSearchParams(),
) {
  for (const field of fields) {
    const value = draft[field].trim();
    if (value !== initialSearch[field]) {
      params.set(field, value);
    } else {
      params.delete(field);
    }
  }
  return params;
}

const dayMilliseconds = 86_400_000;

function parseDay(value: string) {
  if (!/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.valueOf()) &&
    date.toISOString().slice(0, 10) === value
    ? date.valueOf()
    : null;
}

function localCalendarDay(now: number, timezone?: string | null) {
  if (!timezone) return null;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const part = (key: Intl.DateTimeFormatPartTypes) =>
      parts.find(({ type }) => type === key)?.value;
    return parseDay(`${part("year")}-${part("month")}-${part("day")}`);
  } catch {
    return null;
  }
}

function parseCount(value: string) {
  return /^\d+$/.test(value) ? Number(value) : NaN;
}

export function validateSearch(draft: SearchDraft, now = Date.now()) {
  const { destination, countrySlug, citySlug, hotelName, categoryId } = draft;
  if (
    destination.trim().length > DESTINATION_LIMIT ||
    hotelName.trim().length > DESTINATION_LIMIT
  )
    return "destinationLimit";
  if (
    (countrySlug &&
      (countrySlug.length > 180 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(countrySlug))) ||
    (citySlug &&
      (!countrySlug ||
        citySlug.length > 180 ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(citySlug))) ||
    (categoryId && !/^[a-f\d]{24}$/i.test(categoryId))
  )
    return "invalidFilters";

  return validateStay(draft, now);
}

export function validateStay(
  draft: Pick<
    SearchDraft,
    "checkIn" | "checkOut" | "adults" | "children" | "rooms"
  >,
  now = Date.now(),
  timezone?: string | null,
  datesRequired = false,
) {
  const { checkIn, checkOut } = draft;
  if (Boolean(checkIn) !== Boolean(checkOut) || (datesRequired && !checkIn))
    return "datePair";
  if (checkIn && checkOut) {
    const start = parseDay(checkIn);
    const end = parseDay(checkOut);
    if (start === null || end === null) return "invalidDates";
    // A hotel may still be on the previous calendar day relative to UTC.
    const earliestHotelDay =
      localCalendarDay(now, timezone) ??
      Math.floor((now - dayMilliseconds / 2) / dayMilliseconds) *
        dayMilliseconds;
    if (start < earliestHotelDay) return "pastDate";
    if (end <= start) return "dateOrder";
    if ((end - start) / dayMilliseconds > STAY_LIMIT) return "stayLimit";
  }

  const [adults, children, rooms] = [
    draft.adults,
    draft.children,
    draft.rooms,
  ].map(parseCount);
  if (
    ![adults, children, rooms].every(Number.isSafeInteger) ||
    adults < 1 ||
    children < 0 ||
    children > 152 ||
    adults + children > 160 ||
    rooms < 1 ||
    rooms > 8
  )
    return "guestLimit";
  if (adults < rooms) return "adultsPerRoom";
  return null;
}

export function searchInput(draft: SearchDraft): SearchHotelsInput {
  const { checkIn, checkOut, countrySlug, citySlug, hotelName, categoryId } =
    draft;
  return {
    adults: Number(draft.adults),
    children: Number(draft.children),
    rooms: Number(draft.rooms),
    ...(checkIn && checkOut ? { checkIn, checkOut } : {}),
    ...(countrySlug ? { countrySlug } : {}),
    ...(citySlug ? { citySlug } : {}),
    ...(hotelName ? { hotelName: hotelName.trim() } : {}),
    ...(categoryId ? { categoryIds: [categoryId] } : {}),
    ...(!countrySlug &&
    draft.destination.trim() &&
    draft.destination.trim() !== hotelName.trim()
      ? { destination: draft.destination.trim() }
      : {}),
  };
}
