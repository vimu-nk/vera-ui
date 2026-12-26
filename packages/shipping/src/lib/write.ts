import { resolveLocale } from "@vera-ui/react/kit";
import { shippingWords } from "../words";

type Words = typeof shippingWords;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** A length of time in the two units that matter: "2 d 4 h", "6 h", "45 min". */
export function lasting(ms: number, words: Words = shippingWords): string {
  const size = Math.abs(ms);
  if (size < HOUR) return words.minutes(Math.round(size / MINUTE));
  if (size < DAY) {
    const minutes = Math.round(size / MINUTE);
    return words.hours(Math.floor(minutes / 60), minutes % 60);
  }
  const hours = Math.round(size / HOUR);
  return words.days(Math.floor(hours / 24), hours % 24);
}

/** The same without minutes from an hour up, for tight places: "7 h", "2 d 4 h". */
export const roughly = (ms: number, words?: Words) =>
  lasting(Math.abs(ms) < HOUR ? ms : Math.round(ms / HOUR) * HOUR, words);

/** "New York, Houston and Oakland". */
export const listed = (names: readonly string[], words: Words = shippingWords) =>
  names.length < 2
    ? (names[0] ?? "")
    : words.and(names.slice(0, -1).join(", "), names.at(-1) as string);

/** Weights in cargo work are read in tonnes, whatever the unit system: "24.6 t". */
export const tonnes = (value: number, locale?: string, decimals = 1, words = shippingWords) =>
  words.tonnes(value.toLocaleString(resolveLocale(locale), { maximumFractionDigits: decimals }));
