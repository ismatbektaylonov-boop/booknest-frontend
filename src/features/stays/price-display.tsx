export type Money = {
  amountMinor: number;
  currency: string;
  currencyMinorUnits: number;
};

type PriceDisplayProps = Money & { locale: string; unitLabel?: string };

export function PriceDisplay({
  amountMinor,
  currency,
  currencyMinorUnits,
  locale,
  unitLabel,
}: PriceDisplayProps) {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) {
    throw new RangeError(
      "Price must be a non-negative safe integer in minor units.",
    );
  }
  if (
    !Number.isInteger(currencyMinorUnits) ||
    currencyMinorUnits < 0 ||
    currencyMinorUnits > 20
  ) {
    throw new RangeError(
      "Currency minor units must be an integer from 0 through 20.",
    );
  }

  const digits = String(amountMinor).padStart(currencyMinorUnits + 1, "0");
  const decimalIndex = digits.length - currencyMinorUnits;
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "symbol",
    minimumFractionDigits: currencyMinorUnits,
    maximumFractionDigits: currencyMinorUnits,
  });

  const whole = BigInt(digits.slice(0, decimalIndex));
  const fraction = currencyMinorUnits
    ? new Intl.NumberFormat(locale, {
        numberingSystem: formatter.resolvedOptions().numberingSystem,
        useGrouping: false,
        minimumIntegerDigits: currencyMinorUnits,
      }).format(BigInt(digits.slice(decimalIndex)))
    : "";

  const price = formatter
    .formatToParts(whole)
    .map(({ type, value }) => (type === "fraction" ? fraction : value))
    .join("");

  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1.5 text-primary">
      <span className="font-semibold tabular-nums">{price}</span>
      {unitLabel && (
        <span className="text-small text-muted-foreground">{unitLabel}</span>
      )}
    </span>
  );
}
