import { resolveLocale } from "@vera-ui/react/kit";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** A length of time in the two units that matter: "2 d 4 h", "6 h", "45 min". */
export function lasting(ms: number): string {
  const size = Math.abs(ms);
  if (size < HOUR) return `${Math.round(size / MINUTE)} min`;
  if (size < DAY) {
    const minutes = Math.round(size / MINUTE);
    const rest = minutes % 60;
    return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ""}`;
  }
  const hours = Math.round(size / HOUR);
  const rest = hours % 24;
  return `${Math.floor(hours / 24)} d${rest ? ` ${rest} h` : ""}`;
}

/** The same without minutes from an hour up, for tight places: "7 h", "2 d 4 h". */
export const roughly = (ms: number) =>
  Math.abs(ms) < HOUR ? lasting(ms) : lasting(Math.round(ms / HOUR) * HOUR);

/** "New York, Houston and Oakland". */
export const listed = (names: readonly string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** Weights in cargo work are read in tonnes, whatever the unit system: "24.6 t". */
export const tonnes = (value: number, locale?: string, decimals = 1) =>
  `${value.toLocaleString(resolveLocale(locale), { maximumFractionDigits: decimals })} t`;
