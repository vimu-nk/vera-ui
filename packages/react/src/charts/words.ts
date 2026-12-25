import type { FormatSettings } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { writeCount } from "../lib/count";

/** A real minus, as wide as a plus, not a hyphen. */
export const minus = (text: string) => text.replace(/^-|(?<=\s)-(?=\d)/, "−");

/** The ways a drawn chart writes its numbers: in full, short beside a mark, and as a share. */
export function writers(format: FormatValueOptions, settings: FormatSettings) {
  const full = (value: number) => minus(formatValue(value, format, settings));
  return {
    full,
    /** "$472m" in a sentence or beside a mark. */
    short: (value: number) =>
      Math.abs(value) >= 100_000
        ? minus(formatValue(value, { ...format, compact: true, decimals: undefined }, settings))
        : full(value),
    signed: (value: number) => minus(formatValue(value, { ...format, signed: true }, settings)),
    share: (value: number, decimals = 0) =>
      formatValue(value, { type: "percent", decimals, locale: format.locale }, settings),
  };
}

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Writes "3 stages" and "1 stage", with the numbers in the app's language. */
export const counter =
  (locale?: string) =>
  (count: number, one: string, many = `${one}s`): string =>
    `${writeCount(count, locale)} ${count === 1 ? one : many}`;

/** Halfway through a sorted list, and at any other share of the way. */
export function quantile(sorted: readonly number[], share: number): number {
  if (sorted.length === 0) return Number.NaN;
  const spot = (sorted.length - 1) * share;
  const low = Math.floor(spot);
  const from = sorted[low] as number;
  return from + ((sorted[low + 1] ?? from) - from) * (spot - low);
}
