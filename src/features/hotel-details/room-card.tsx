"use client";

import { BedDouble, UsersRound, Maximize } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CatalogCover } from "@/features/stays/catalog-cover";
import { catalogPhotos } from "@/features/stays/catalog-media";
import { PriceDisplay } from "@/features/stays/price-display";
import type {
  GetPropertyOffersQuery,
  PropertyRoomFragment,
} from "@/graphql/generated/graphql";
import { validMinorPrice } from "./stay-selection";

export type RoomOffer =
  GetPropertyOffersQuery["getAvailableRoomTypes"]["items"][number];
export type RoomAmenity = { id: string; name: string };

export function RoomCard({
  room,
  offer,
  amenities,
  hotelSlug,
  mediaOrigin,
  rechecking,
  selected,
  onSelect,
}: {
  room: PropertyRoomFragment;
  offer?: RoomOffer;
  amenities: RoomAmenity[];
  hotelSlug: string;
  mediaOrigin?: string;
  rechecking: boolean;
  selected: boolean;
  onSelect: (offer: RoomOffer) => void;
}) {
  const t = useTranslations("Property");
  const media = useTranslations("SearchResults");
  const locale = useLocale();
  const photos = catalogPhotos(
    room.roomImages,
    mediaOrigin,
    hotelSlug,
    room.roomTypeSlug,
  );
  const image = photos[0];
  const nightlyPrice = offer?.nightlyPrice ?? room.roomBasePrice;
  const currency = offer?.currency ?? room.roomCurrency;
  const precision = offer?.currencyMinorUnits ?? room.roomCurrencyMinorUnits;
  const rate =
    validMinorPrice(nightlyPrice) &&
    /^[A-Z]{3}$/.test(currency) &&
    Number.isInteger(precision) &&
    precision >= 0 &&
    precision <= 20;
  const capacity = t("capacity", {
    adults: room.roomMaxAdults,
    children: room.roomMaxChildren,
    total: room.roomMaxGuests,
  });
  const beds = room.roomBeds.map((bed) =>
    t(`beds.${bed.bedType}`, { count: bed.quantity }),
  );
  const size =
    Number.isFinite(room.roomSize) && room.roomSize > 0
      ? t("roomSize", { size: room.roomSize })
      : undefined;
  const details = (
    <ul className="grid gap-2 text-small text-muted-foreground">
      {size && (
        <li className="flex items-center gap-2">
          <Maximize
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          {size}
        </li>
      )}
      {beds.length > 0 && (
        <li className="flex items-center gap-2">
          <BedDouble
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          {beds.join(" · ")}
        </li>
      )}
      <li className="flex items-center gap-2">
        <UsersRound
          aria-hidden="true"
          className="size-4 shrink-0 text-primary"
        />
        {capacity}
      </li>
    </ul>
  );

  return (
    <article className="min-w-0">
      <Card className="grid overflow-hidden sm:grid-cols-[minmax(11rem,.85fr)_minmax(0,1.4fr)]">
        <div className="self-start">
          <CatalogCover
            key={image?.src ?? room._id}
            image={image}
            fallback={t("noRoomPhoto")}
            creditLabel={media("imageCredit")}
            derivativeLabel={media("imageDerivative")}
          />
        </div>
        <div className="grid min-w-0 gap-3 p-4 sm:p-5">
          <h3 className="wrap-break-word font-display text-h4 text-primary">
            {room.roomTypeName}
          </h3>
          {room.roomDescription && (
            <p className="line-clamp-2 wrap-break-word text-small text-muted-foreground">
              {room.roomDescription}
            </p>
          )}
          {details}
          {amenities.length > 0 && (
            <p className="wrap-break-word text-caption text-muted-foreground">
              {amenities
                .slice(0, 3)
                .map(({ name }) => name)
                .join(" · ")}
            </p>
          )}
          <div className="grid gap-1.5 border-t border-border pt-3 text-small">
            {room.isDemo && (
              <Badge variant="warning" className="w-fit">
                {t("demoLabel")}
              </Badge>
            )}
            <p className="text-muted-foreground">
              {offer ? t("availableForStay") : t("datesForAvailability")}
            </p>
            {rate ? (
              <PriceDisplay
                amountMinor={nightlyPrice}
                currency={currency}
                currencyMinorUnits={precision}
                locale={locale}
                unitLabel={offer ? media("nightly") : t("listedNightly")}
              />
            ) : (
              <p className="text-muted-foreground">
                {media("priceUnavailable")}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  aria-label={t("detailsFor", { room: room.roomTypeName })}
                >
                  {t("roomDetails")}
                </Button>
              </DialogTrigger>
              <DialogContent closeLabel={t("close")}>
                <DialogTitle>{room.roomTypeName}</DialogTitle>
                <DialogDescription>{t("roomDetails")}</DialogDescription>
                {photos.length > 0 && (
                  <div className="mt-4 grid gap-3">
                    {photos.map((photo) => (
                      <CatalogCover
                        key={photo.src}
                        image={photo}
                        fallback={t("noRoomPhoto")}
                        creditLabel={media("imageCredit")}
                        derivativeLabel={media("imageDerivative")}
                      />
                    ))}
                  </div>
                )}
                <div className="mt-4 grid gap-3">
                  {room.roomDescription && (
                    <p className="whitespace-pre-line wrap-break-word text-small">
                      {room.roomDescription}
                    </p>
                  )}
                  {details}
                  {amenities.length > 0 && (
                    <ul className="grid gap-1 text-small">
                      {amenities.map(({ id, name }) => (
                        <li key={id}>{name}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </DialogContent>
            </Dialog>
            {offer && (
              <Button
                onClick={() => onSelect(offer)}
                disabled={rechecking}
                aria-label={t("selectNamed", { room: room.roomTypeName })}
                aria-pressed={selected}
              >
                {rechecking
                  ? t("checkingRoom")
                  : selected
                    ? t("selected")
                    : t("selectRoom")}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </article>
  );
}
