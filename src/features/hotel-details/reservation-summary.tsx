"use client";

import { CalendarDays } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PriceDisplay } from "@/features/stays/price-display";
import type { CheckoutSelection } from "./stay-selection";

export type ReviewedStay = {
  room: string;
  details: CheckoutSelection;
  changed: boolean;
};

function SummaryContent({
  selection,
  cancellation,
  onAccept,
}: {
  selection: ReviewedStay;
  cancellation?: string | null;
  onAccept: () => void;
}) {
  const t = useTranslations("Property");
  const search = useTranslations("SearchResults");
  const locale = useLocale();
  const { room, details, changed } = selection;
  const fmt = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
  const money = {
    currency: details.currency,
    currencyMinorUnits: details.currencyMinorUnits,
    locale,
  };

  return (
    <div className="grid min-w-0 gap-3">
      <p className="wrap-break-word font-semibold text-primary">{room}</p>
      {details.isDemo && (
        <div className="grid gap-1">
          <Badge variant="warning" className="w-fit">
            {t("demoLabel")}
          </Badge>
          <p className="text-small text-muted-foreground">
            {t("demoDisclosure")}
          </p>
        </div>
      )}
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-small">
        <div>
          <dt className="text-muted-foreground">{t("arrival")}</dt>
          <dd>{fmt.format(new Date(details.checkIn + "T00:00:00Z"))}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("departure")}</dt>
          <dd>{fmt.format(new Date(details.checkOut + "T00:00:00Z"))}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("stayLength")}</dt>
          <dd>{t("nights", { count: details.nights })}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("roomQuantity")}</dt>
          <dd>{details.rooms}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t("group")}</dt>
          <dd>
            {t("guests", {
              adults: details.adults,
              children: details.children,
            })}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{search("currency")}</dt>
          <dd>{details.currency}</dd>
        </div>
      </dl>
      <div className="grid gap-1 border-t border-border pt-3 text-small">
        <PriceDisplay
          {...money}
          amountMinor={details.nightlyPrice}
          unitLabel={search("nightly")}
        />
        <PriceDisplay
          {...money}
          amountMinor={details.estimatedTotalPrice}
          unitLabel={search("total")}
        />
      </div>
      {cancellation && (
        <p className="whitespace-pre-line wrap-break-word text-small text-muted-foreground">
          <strong>{t("cancellation")}</strong> {cancellation}
        </p>
      )}
      {changed ? (
        <>
          <p role="status" className="text-small text-warning">
            {t("priceChanged")}
          </p>
          <Button onClick={onAccept}>{t("acceptUpdated")}</Button>
        </>
      ) : (
        <p className="text-small text-muted-foreground">
          {t("selectionReviewed")}
        </p>
      )}
    </div>
  );
}

export function ReservationSummary({
  selection,
  cancellation,
  onAccept,
}: {
  selection: ReviewedStay | null;
  cancellation?: string | null;
  onAccept: () => void;
}) {
  const t = useTranslations("Property");
  const locale = useLocale();
  return (
    <>
      <aside
        aria-label={t("summary")}
        className="hidden self-start lg:sticky lg:top-[calc(var(--site-header-height)+4.75rem)] lg:block"
      >
        <Card className="bg-secondary/55">
          <CardContent className="grid gap-4">
            <h3 className="font-display text-h4 text-primary">
              {t("summary")}
            </h3>
            {selection ? (
              <SummaryContent
                selection={selection}
                cancellation={cancellation}
                onAccept={onAccept}
              />
            ) : (
              <p className="flex items-start gap-2 text-small text-muted-foreground">
                <CalendarDays
                  className="mt-1 size-4 shrink-0"
                  aria-hidden="true"
                />
                {t("chooseRoom")}
              </p>
            )}
          </CardContent>
        </Card>
      </aside>
      {selection && (
        <Dialog>
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface shadow-md lg:hidden">
            <div className="mx-auto flex max-w-screen-md items-center justify-between gap-2 px-4 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))]">
              <div className="min-w-0">
                <p className="truncate text-caption text-muted-foreground">
                  {selection.room}
                </p>
                <PriceDisplay
                  amountMinor={selection.details.estimatedTotalPrice}
                  currency={selection.details.currency}
                  currencyMinorUnits={selection.details.currencyMinorUnits}
                  locale={locale}
                />
                {selection.details.isDemo && (
                  <p className="text-caption font-semibold text-warning">
                    {t("demoLabel")}
                  </p>
                )}
              </div>
              <DialogTrigger asChild>
                <Button variant="outline" className="shrink-0">
                  {t("viewSummary")}
                </Button>
              </DialogTrigger>
            </div>
          </div>
          <DialogContent closeLabel={t("close")}>
            <DialogTitle>{t("summary")}</DialogTitle>
            <DialogDescription className="mb-4">
              {t("summaryDescription")}
            </DialogDescription>
            <SummaryContent
              selection={selection}
              cancellation={cancellation}
              onAccept={onAccept}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
