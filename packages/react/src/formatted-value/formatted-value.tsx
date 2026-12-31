import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { ExactText } from "../lib/exact";
import { resolveLocale } from "../lib/locale";
import { useWords } from "../lib/use-words";
import { type FormatSettings, type UnitSystem, useFormat } from "./format-provider";
import { formattedValueWords } from "./words";

export type ValueType = "number" | "currency" | "percent" | "unit";

/** Units Vera can show. Give values in these; imperial readers see the matching unit. */
export type MetricUnit =
  | "millimeter"
  | "centimeter"
  | "meter"
  | "kilometer"
  | "gram"
  | "kilogram"
  | "milliliter"
  | "liter"
  | "celsius"
  | "kilometer-per-hour";

/** Units that read the same everywhere. */
export type PlainUnit =
  | "second"
  | "minute"
  | "hour"
  | "day"
  | "week"
  | "month"
  | "year"
  | "byte"
  | "kilobyte"
  | "megabyte"
  | "gigabyte"
  | "degree";

const IMPERIAL: Record<MetricUnit, [string, (value: number) => number]> = {
  millimeter: ["inch", (v) => v / 25.4],
  centimeter: ["inch", (v) => v / 2.54],
  meter: ["foot", (v) => v / 0.3048],
  kilometer: ["mile", (v) => v / 1.609344],
  gram: ["ounce", (v) => v / 28.349523125],
  kilogram: ["pound", (v) => v / 0.45359237],
  milliliter: ["fluid-ounce", (v) => v / 29.5735295625],
  liter: ["gallon", (v) => v / 3.785411784],
  celsius: ["fahrenheit", (v) => (v * 9) / 5 + 32],
  "kilometer-per-hour": ["mile-per-hour", (v) => v / 1.609344],
};

export interface FormatValueOptions {
  /** What the number is. `percent` takes a share, so 0.125 reads 12.5%. @default "number" */
  type?: ValueType;
  /** Three letters: "USD", "EUR". Falls back to the FormatProvider's. */
  currency?: string;
  /** For `type="unit"`: "kilogram", "kilometer", "celsius", "hour". Give metric values. */
  unit?: MetricUnit | PlainUnit;
  /** Falls back to the FormatProvider's, else metric. */
  units?: UnitSystem;
  /** Shortens big numbers: 1,240,000 becomes 1.2M. */
  compact?: boolean;
  /** Exact number of decimal places. By default, only as many as needed (2 at most). */
  decimals?: number;
  /** Shows + on numbers above zero, for changes. */
  signed?: boolean;
  /** Shows amounts below zero in brackets, as in accounts: (1,200.00). */
  accounting?: boolean;
  locale?: string;
}

let told = false;
/** Tells the developer once. A chart with a missing setting asks hundreds of times. */
function tellCurrencyIsMissing(): void {
  if (told) return;
  told = true;
  console.error("Vera UI: a currency value needs `currency`, or a FormatProvider with one.");
}

/** The language, Intl options and converted number that show a value the way its reader expects. */
export function resolveFormat(
  value: number,
  options: FormatValueOptions,
  settings: FormatSettings,
): { locale: string; format: Intl.NumberFormatOptions; shown: number } {
  const currency = options.currency ?? settings.currency;
  let type = options.type ?? "number";
  if (type === "currency" && !currency) {
    // The amount without its sign is still worth more to people than an error page.
    tellCurrencyIsMissing();
    type = "number";
  }
  const units = options.units ?? settings.units ?? "metric";
  let unit: string | undefined = options.unit;
  let shown = value;
  const imperial = IMPERIAL[options.unit as MetricUnit];
  if (type === "unit" && units === "imperial" && imperial) {
    unit = imperial[0];
    shown = imperial[1](value);
  }
  const { decimals, compact } = options;
  const converted = shown !== value;
  const page = resolveLocale(options.locale ?? settings.locale);
  // British English shortens a million to "m", which reads as metres. Everyone reads "M".
  const locale = compact && /^en-GB\b/.test(page) ? "en-US" : page;
  const format: Intl.NumberFormatOptions = {
    ...(type === "currency"
      ? { style: "currency", currency, currencySign: options.accounting ? "accounting" : undefined }
      : type === "percent"
        ? { style: "percent" }
        : type === "unit"
          ? { style: "unit", unit, unitDisplay: "short" }
          : {}),
    ...(compact ? { notation: "compact" } : {}),
    ...(decimals !== undefined
      ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals }
      : compact || converted
        ? { minimumFractionDigits: 0, maximumFractionDigits: 1 }
        : type === "currency"
          ? {}
          : { maximumFractionDigits: 2 }),
    signDisplay: options.signed ? "exceptZero" : "auto",
  };
  return { locale, format, shown };
}

const formats = new Map<string, Intl.NumberFormat>();

function build(
  value: number,
  options: FormatValueOptions,
  settings: FormatSettings,
): [Intl.NumberFormat, number] {
  const { locale, format, shown } = resolveFormat(value, options, settings);
  // Making one is slow, and a chart or a table asks for the same one hundreds of times.
  const key = `${locale}${JSON.stringify(format)}`;
  let made = formats.get(key);
  if (!made) {
    made = new Intl.NumberFormat(locale, format);
    formats.set(key, made);
  }
  return [made, shown];
}

/** The same formatting as text, for charts, exports and messages. */
export function formatValue(
  value: number,
  options: FormatValueOptions = {},
  settings: FormatSettings = {},
): string {
  const [format, shown] = build(value, options, settings);
  return format.format(shown);
}

/** The same formatting cut into its digits, separators and signs. */
export function formatParts(
  value: number,
  options: FormatValueOptions,
  settings: FormatSettings,
): Intl.NumberFormatPart[] {
  const [format, shown] = build(value, options, settings);
  return format.formatToParts(shown);
}

export interface EmptyValueProps {
  /** What screen readers hear. @default "Not set" */
  label?: string;
  className?: string;
}

/** A dash for a value nobody has filled in. Never used for zero, which is a real value. */
export function EmptyValue({ label, className }: EmptyValueProps): ReactElement {
  const words = useWords("formattedValue", formattedValueWords);
  return (
    <span className={cn("text-fact-empty", className)}>
      <span aria-hidden="true">–</span>
      <span className="sr-only">{label ?? words.empty}</span>
    </span>
  );
}

export interface FormattedValueProps extends FormatValueOptions {
  /** The number. Nothing (null or undefined) shows a dash, read as "Not set". */
  value: number | null | undefined;
  /** What screen readers hear when there is no value. @default "Not set" */
  emptyLabel?: string;
  /** Draws the currency or unit a little quieter than the number. @default true */
  quietUnit?: boolean;
  /**
   * With `compact`, lets people reach the full number by hover, focus or tap. Turn off inside
   * links and buttons. @default true
   */
  interactive?: boolean;
  className?: string;
}

/**
 * A number written the way its reader expects: thousands, decimals, currency and units follow
 * their language, and units turn imperial when the person chose that. Digits line up in columns.
 */
export function FormattedValue({
  value,
  emptyLabel,
  quietUnit = true,
  interactive = true,
  className,
  ...options
}: FormattedValueProps): ReactElement {
  const settings = useFormat();
  if (value === null || value === undefined || Number.isNaN(value)) {
    return <EmptyValue label={emptyLabel} className={className} />;
  }
  const [format, shown] = build(value, options, settings);
  const parts = format.formatToParts(shown);
  const text = parts.map((part, index) =>
    quietUnit && (part.type === "currency" || part.type === "unit") ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: parts of one number never move
      <span key={index} className="font-normal text-fact-label">
        {part.value}
      </span>
    ) : (
      part.value
    ),
  );
  const look = cn("tabular-nums whitespace-nowrap", className);
  if (options.compact) {
    const exact = formatValue(value, { ...options, compact: false }, settings);
    if (exact !== format.format(shown)) {
      return (
        <ExactText exact={exact} interactive={interactive} className={look}>
          {text}
        </ExactText>
      );
    }
  }
  return <span className={look}>{text}</span>;
}
