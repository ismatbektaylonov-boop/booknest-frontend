"use client";

import { skipToken, useApolloClient, useQuery } from "@apollo/client/react";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/layout/states";
import { StayFields } from "@/features/hotel-search/stay-fields";
import { STAY_LIMIT } from "@/features/hotel-search/search-params";
import { classifyGraphQLError } from "@/graphql/errors/classify";
import {
  CheckRoomAvailabilityDocument,
  GetPropertyOffersDocument,
  GetPropertyRoomTypesDocument,
} from "@/graphql/generated/graphql";
import { useRouter } from "@/i18n/navigation";
import { propertyPath } from "./property-path";
import { ReservationSummary, type ReviewedStay } from "./reservation-summary";
import { RoomCard, type RoomAmenity, type RoomOffer } from "./room-card";
import {
  checkoutSelection,
  stayQuery,
  stayVariables,
  validateRoomStay,
  type StayDraft,
} from "./stay-selection";

const pageSize = 8;

export function RoomSelection({
  hotelSlug,
  timezone,
  initial,
  malformed,
  initialIssue,
  mediaOrigin,
  amenities,
  cancellation,
}: {
  hotelSlug: string;
  timezone?: string | null;
  initial: StayDraft;
  malformed: boolean;
  initialIssue: ReturnType<typeof validateRoomStay> | "invalidFilters";
  mediaOrigin?: string;
  amenities: RoomAmenity[];
  cancellation?: string | null;
}) {
  const t = useTranslations("Property");
  const search = useTranslations("Search");
  const results = useTranslations("SearchResults");
  const errors = useTranslations("Errors");
  const loading = useTranslations("Loading");
  const router = useRouter();
  const client = useApolloClient();
  const errorId = useId();
  const [draft, setDraft] = useState(initial);
  const [formError, setFormError] = useState<
    ReturnType<typeof validateRoomStay> | "invalidFilters" | null
  >(initialIssue);
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState<ReviewedStay | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const [quoteError, setQuoteError] = useState<
    "unavailableRoom" | "quoteFailed" | null
  >(null);
  const [navigating, startNavigation] = useTransition();
  const verify = useRef<AbortController | null>(null);
  const dated = !initialIssue && !!initial.checkIn;
  const dirty =
    JSON.stringify(stayQuery(draft)) !== JSON.stringify(stayQuery(initial));

  const publicRooms = useQuery(
    GetPropertyRoomTypesDocument,
    !dated
      ? {
          variables: { hotelSlug, input: { page, pageSize } },
          ssr: false,
          notifyOnNetworkStatusChange: true,
        }
      : skipToken,
  );
  const available = useQuery(
    GetPropertyOffersDocument,
    dated
      ? {
          variables: {
            input: { ...stayVariables(initial, hotelSlug), page, pageSize },
          },
          ssr: false,
          notifyOnNetworkStatusChange: true,
        }
      : skipToken,
  );
  const query = dated ? available : publicRooms;
  const offerPage = dated ? available.data?.getAvailableRoomTypes : undefined;
  const catalogPage = dated ? undefined : publicRooms.data?.getRoomTypesByHotel;
  const entries = offerPage
    ? offerPage.items.map((offer) => ({ room: offer.roomType, offer }))
    : (catalogPage?.items ?? []).map((room) => ({ room, offer: undefined }));
  const active = entries.filter(({ room }) => room.roomStatus === "ACTIVE");
  const total = offerPage?.total ?? catalogPage?.total ?? 0;
  const pages = Math.min(1000, Math.ceil(total / pageSize));

  useEffect(() => () => verify.current?.abort(), []);

  function clearQuote() {
    verify.current?.abort();
    setSelection(null);
    setChecking(null);
    setQuoteError(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = validateRoomStay(draft, timezone);
    setFormError(invalid);
    if (invalid) {
      const field =
        invalid === "guestLimit" || invalid === "adultsPerRoom"
          ? "adults"
          : draft.checkIn && invalid !== "pastDate"
            ? "checkOut"
            : "checkIn";
      const input = event.currentTarget.elements.namedItem(field);
      if (input instanceof HTMLElement) input.focus();
      return;
    }
    clearQuote();
    if (!dirty && !malformed) {
      if (page !== 1) setPage(1);
      else void query.refetch().catch(() => {});
      return;
    }
    startNavigation(() =>
      router.push(
        { pathname: propertyPath(hotelSlug), query: stayQuery(draft) },
        { scroll: false },
      ),
    );
  }

  async function select(offer: RoomOffer) {
    if (dirty || !dated || query.loading) return;
    clearQuote();
    const controller = new AbortController();
    verify.current = controller;
    const room = offer.roomType.roomTypeSlug;
    setChecking(room);
    const input = { ...stayVariables(initial, hotelSlug), roomTypeSlug: room };
    try {
      const { data } = await client.query({
        query: CheckRoomAvailabilityDocument,
        variables: { input },
        context: {
          queryDeduplication: false,
          fetchOptions: { signal: controller.signal },
        },
      });
      if (controller.signal.aborted) return;
      const quote = data?.checkRoomAvailability;
      if (!quote?.available) {
        setQuoteError(quote ? "unavailableRoom" : "quoteFailed");
        return;
      }
      const details = checkoutSelection(input, quote, timezone);
      if (!details) {
        setQuoteError("quoteFailed");
        return;
      }
      setSelection({
        room: offer.roomType.roomTypeName,
        details,
        changed:
          offer.nightlyPrice !== details.nightlyPrice ||
          offer.currency !== details.currency ||
          offer.estimatedTotalPrice !== details.estimatedTotalPrice ||
          offer.roomType.isDemo !== details.isDemo,
      });
    } catch (error) {
      if (!controller.signal.aborted)
        setQuoteError(
          classifyGraphQLError(error).messageKey === "notFound"
            ? "unavailableRoom"
            : "quoteFailed",
        );
    } finally {
      if (verify.current === controller && !controller.signal.aborted)
        setChecking(null);
    }
  }

  const dateError =
    !!formError &&
    ["datePair", "invalidDates", "pastDate", "dateOrder", "stayLimit"].includes(
      formError,
    );
  const guestError =
    formError === "guestLimit" || formError === "adultsPerRoom";

  return (
    <section
      id="rooms"
      aria-labelledby="rooms-title"
      className={selection ? "scroll-mt-36 pb-20 lg:pb-0" : "scroll-mt-36"}
    >
      <h2 id="rooms-title" className="mb-4 font-display text-h2 text-primary">
        {t("roomsTitle")}
      </h2>
      <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 gap-4">
          <form
            aria-label={t("stayForm")}
            className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:p-5"
            noValidate
            onSubmit={submit}
          >
            <StayFields
              draft={draft}
              bordered
              dateError={dateError}
              guestError={guestError}
              errorId={formError ? errorId : undefined}
              onChange={(key, value) => {
                setDraft((old) => ({ ...old, [key]: value }));
                setFormError(null);
                clearQuote();
              }}
            />
            {formError && (
              <p
                id={errorId}
                role="alert"
                className="text-small text-destructive"
              >
                {formError === "stayLimit"
                  ? search(formError, { max: STAY_LIMIT })
                  : formError === "invalidCurrency"
                    ? results(formError)
                    : search(formError)}
              </p>
            )}
            {draft.currency && (
              <div className="flex flex-wrap items-center gap-2 text-caption text-muted-foreground">
                <p>{t("stayCurrency", { currency: draft.currency })}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDraft((old) => ({ ...old, currency: "" }));
                    setFormError(null);
                    clearQuote();
                  }}
                >
                  {t("clearCurrency")}
                </Button>
              </div>
            )}
            {timezone && (
              <p className="text-caption text-muted-foreground">
                {t("hotelTime", { timezone })}
              </p>
            )}
            <Button type="submit" disabled={navigating} className="w-fit">
              {t("checkStay")}
            </Button>
          </form>
          {dirty ? (
            <p
              role="status"
              className="rounded-md border border-border bg-secondary/60 p-3 text-small"
            >
              {t("searchChanged")}
            </p>
          ) : query.loading || navigating ? (
            <LoadingState label={loading("rooms")} />
          ) : query.error ? (
            <ErrorState
              title={t("roomServiceError")}
              description={errors(classifyGraphQLError(query.error).messageKey)}
              action={
                <Button
                  variant="outline"
                  onClick={() => void query.refetch().catch(() => {})}
                >
                  {t("retry")}
                </Button>
              }
            />
          ) : active.length === 0 ? (
            <EmptyState
              title={t(dated ? "noAvailableRooms" : "noListedRooms")}
              description={t(dated ? "changeStay" : "noListedRoomsCopy")}
              action={
                page > 1 ? (
                  <Button variant="outline" onClick={() => setPage(1)}>
                    {results("firstPage")}
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid gap-3">
                {active.map(({ room, offer }) => (
                  <RoomCard
                    key={room._id}
                    room={room}
                    offer={offer}
                    hotelSlug={hotelSlug}
                    mediaOrigin={mediaOrigin}
                    amenities={
                      offer
                        ? offer.roomAmenities.map((row) => ({
                            id: row._id,
                            name: row.amenityName,
                          }))
                        : amenities.filter((row) =>
                            room.roomAmenities.includes(row.id),
                          )
                    }
                    rechecking={checking === room.roomTypeSlug}
                    selected={
                      selection?.details.roomTypeSlug === room.roomTypeSlug
                    }
                    onSelect={select}
                  />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={pages}
                onPageChange={(next) => {
                  clearQuote();
                  setPage(next);
                }}
                label={t("roomPages")}
                previousLabel={results("previous")}
                nextLabel={results("next")}
                pageLabel={results("page", { page, totalPages: pages })}
              />
            </>
          )}
          {quoteError && (
            <p
              role="alert"
              className="rounded-md border border-border bg-surface p-3 text-small text-destructive"
            >
              {t(quoteError)}
            </p>
          )}
        </div>
        <ReservationSummary
          selection={selection}
          cancellation={cancellation}
          onAccept={() =>
            setSelection((old) => old && { ...old, changed: false })
          }
        />
      </div>
    </section>
  );
}
