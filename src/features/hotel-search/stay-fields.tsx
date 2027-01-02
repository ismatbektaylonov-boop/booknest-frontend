"use client";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { SearchDraft } from "./search-params";
type StayField = "checkIn" | "checkOut" | "adults" | "children" | "rooms";

const dateFields = ["checkIn", "checkOut"] as const;
const guestFields = [
  { key: "adults", min: 1, max: 160 },
  { key: "children", min: 0, max: 152 },
  { key: "rooms", min: 1, max: 8 },
] as const;

export function StayFields({
  draft,
  onChange,
  dateError,
  guestError,
  errorId,
  bordered,
}: {
  draft: Pick<SearchDraft, StayField>;
  onChange: (field: StayField, value: string) => void;
  dateError?: boolean;
  guestError?: boolean;
  errorId?: string;
  bordered?: boolean;
}) {
  const t = useTranslations("Search");
  const id = useId();
  return (
    <>
      <div
        className={cn(
          "grid min-w-0 grid-cols-2 gap-3",
          !bordered &&
            "border-b border-border pb-1 lg:border-e lg:border-b-0 lg:pe-3 lg:pb-0",
        )}
      >
        {dateFields.map((key) => (
          <div key={key} className="grid min-w-0 content-start gap-1">
            <Label htmlFor={id + key}>{t(key)}</Label>
            <Input
              id={id + key}
              name={key}
              type="date"
              value={draft[key]}
              aria-invalid={dateError || undefined}
              aria-describedby={dateError ? errorId : undefined}
              className={cn(
                "block min-w-0 text-small",
                !bordered && "border-transparent bg-transparent px-0",
              )}
              onChange={(event) => onChange(key, event.target.value)}
            />
          </div>
        ))}
      </div>
      <div className="grid min-w-0 grid-cols-3 gap-2">
        {guestFields.map(({ key, min, max }) => (
          <div key={key} className="grid min-w-0 content-start gap-1">
            <Label
              htmlFor={id + key}
              className="wrap-break-word text-caption lg:text-label"
            >
              {t(key)}
            </Label>
            <Input
              id={id + key}
              name={key}
              type="number"
              min={min}
              max={max}
              inputMode="numeric"
              value={draft[key]}
              aria-invalid={guestError || undefined}
              aria-describedby={guestError ? errorId : undefined}
              className={cn(
                "min-w-0 text-small",
                !bordered && "border-transparent bg-transparent px-0",
              )}
              onChange={(event) => onChange(key, event.target.value)}
            />
          </div>
        ))}
      </div>
    </>
  );
}
