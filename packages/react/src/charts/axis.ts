import type { FormatSettings } from "../formatted-value/format-provider";
import {
  type FormatValueOptions,
  formatValue,
  resolveFormat,
} from "../formatted-value/formatted-value";
import { plainSpaces, resolveLocale } from "../lib/locale";
import { daysBetween, formatExact, isDayOnly, readDate, toDay, toInstant } from "../lib/time";
import { wordsFor } from "../lib/words";
import { chartWords } from "./chart.words";
import { minus } from "./words";

/** Where a point sits along a chart: a name, a day, a month ("2026-12") or a moment. */
export type ChartX = string | number | Date;

type Grain = "year" | "month" | "day" | "time";

export interface XAxis {
  /** Days and moments are spaced by time; names are spaced evenly. */
  kind: "time" | "name";
  grain: Grain;
  /** Plain days and months mean the same everywhere and never move between time zones. */
  plain: boolean;
  /** Its place in time, in milliseconds. */
  at: (x: ChartX) => number;
  /** For the axis: "Jan", "Dec 27", "14:00". */
  short: (x: ChartX, first?: boolean) => string;
  /** For the tooltip and the table: "December 2026", "December 27, 2026 at 2:00 PM (UTC)". */
  long: (x: ChartX) => string;
  /** For a sentence, without a year they all share: "October", "December 27". */
  spoken: (x: ChartX) => string;
  /** Round places for labels between two moments. */
  ticks: (from: number, to: number, count: number) => number[];
}

const DAY = 86_400_000;
const HOUR = 3_600_000;
const MONTH_ONLY = /^\d{4}-(0[1-9]|1[0-2])$/;
const MOMENT = /^\d{4}-\d{2}-\d{2}T\d{2}/;

const name = (x: ChartX) => (x instanceof Date ? x.toISOString() : String(x));

/** Works out what the x values are and how to write them. */
export function readAxis(values: readonly ChartX[], settings: FormatSettings): XAxis {
  const locale = resolveLocale(settings.locale);
  const months =
    values.length > 0 && values.every((x) => typeof x === "string" && MONTH_ONLY.test(x));
  const days = !months && values.length > 0 && values.every(isDayOnly);
  const moments =
    !months &&
    !days &&
    values.length > 0 &&
    values.every((x) => x instanceof Date || (typeof x === "string" && MOMENT.test(x)));
  if (!months && !days && !moments) {
    return {
      kind: "name",
      grain: "day",
      plain: true,
      at: () => Number.NaN,
      short: name,
      long: name,
      spoken: name,
      ticks: () => [],
    };
  }

  const plain = !moments;
  const zone = plain ? "UTC" : settings.timeZone;
  const at = (x: ChartX) =>
    months
      ? Date.parse(`${x}-01`)
      : typeof x === "string" && isDayOnly(x)
        ? Date.parse(x)
        : readDate(x).getTime();
  const places = values.map(at).sort((a, b) => a - b);
  let gap = Number.POSITIVE_INFINITY;
  for (let i = 1; i < places.length; i += 1) {
    const step = (places[i] as number) - (places[i - 1] as number);
    if (step > 0) gap = Math.min(gap, step);
  }
  const grain: Grain =
    gap >= 364 * DAY && gap !== Number.POSITIVE_INFINITY
      ? "year"
      : months || (gap >= 27 * DAY && gap !== Number.POSITIVE_INFINITY)
        ? "month"
        : plain || gap >= 22 * HOUR
          ? "day"
          : "time";
  const write = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: zone });
    return (ms: number) => format.format(ms);
  };
  const first = places[0] ?? 0;
  const last = places.at(-1) ?? 0;
  const oneYear = toDay(first, zone).slice(0, 4) === toDay(last, zone).slice(0, 4);
  const year = write({ year: "numeric" });
  const month = write({ month: "short" });
  const monthYear = write({ month: "short", year: "numeric" });
  const day = write({ day: "numeric", month: "short" });
  const dayYear = write({ day: "numeric", month: "short", year: "numeric" });
  const time = write({ hour: "numeric", minute: "2-digit" });
  // A whole hour stays short on a 12-hour clock: "9 AM".
  const clock = (ms: number) => plainSpaces(time(ms)).replace(/:00(?=\s[ap]\.?m)/i, "");
  const longMonth = write({ month: "long", year: "numeric" });
  const spokenMonth = write(oneYear ? { month: "long" } : { month: "long", year: "numeric" });
  const longDay = write({ day: "numeric", month: "long", year: "numeric" });
  const spokenDay = write(
    oneYear
      ? { day: "numeric", month: "long" }
      : { day: "numeric", month: "long", year: "numeric" },
  );
  const longYear = year;

  const short = (x: ChartX, isFirst = false) => {
    const ms = typeof x === "number" ? x : at(x);
    const date = toDay(ms, zone);
    if (grain === "year") return year(ms);
    // The year appears where it changes, and once at the start when there is more than one.
    if (grain === "month")
      return !oneYear && (isFirst || date.slice(5, 7) === "01") ? monthYear(ms) : month(ms);
    if (grain === "day") return !oneYear && isFirst ? dayYear(ms) : day(ms);
    return clock(ms) === clock(toInstant(date, "00:00", zone).getTime()) || isFirst
      ? day(ms)
      : clock(ms);
  };

  return {
    kind: "time",
    grain,
    plain,
    at,
    short,
    long: (x) =>
      grain === "year"
        ? longYear(at(x))
        : grain === "month"
          ? longMonth(at(x))
          : grain === "day"
            ? longDay(at(x))
            : formatExact(at(x), locale, zone),
    spoken: (x) =>
      grain === "year"
        ? longYear(at(x))
        : grain === "month"
          ? spokenMonth(at(x))
          : grain === "day"
            ? spokenDay(at(x))
            : wordsFor("chart", chartWords, settings).timeOnDay(clock(at(x)), spokenDay(at(x))),
    ticks: (from, to, count) => timeTicks(from, to, Math.max(2, count), grain, zone),
  };
}

const pad = (n: number, size = 2) => String(n).padStart(size, "0");
const midnight = (day: string, zone?: string) =>
  zone === "UTC" ? Date.parse(day) : toInstant(day, "00:00", zone).getTime();

/**
 * Round months, days and hours between two moments, on the clock of `zone`. Midnight in New York is
 * not midnight in UTC, and a day is not always 24 hours, so this counts calendar days.
 */
export function timeTicks(
  from: number,
  to: number,
  count: number,
  grain: Grain,
  zone?: string,
): number[] {
  const start = toDay(from, zone);
  const end = toDay(to, zone);
  const span = daysBetween(start, end);
  const inside = (list: number[]) => list.filter((ms) => ms >= from && ms <= to);

  if (grain === "time" && span <= count) {
    const hours = (to - from) / HOUR;
    const step = [0.25, 0.5, 1, 2, 3, 6, 12, 24].find((each) => hours / each <= count) ?? 24;
    const ticks: number[] = [];
    for (let d = 0; d <= span; d += 1) {
      const date = toDay(Date.parse(start) + d * DAY, "UTC");
      for (let h = 0; h < 24; h += step) {
        const time = `${pad(Math.floor(h))}:${pad((h % 1) * 60)}`;
        ticks.push(toInstant(date, time, zone).getTime());
      }
    }
    return [...new Set(inside(ticks))];
  }
  if (span <= count * 14 && (grain === "day" || grain === "time")) {
    const step = [1, 2, 7, 14].find((each) => span / each <= count) ?? 14;
    const ticks: number[] = [];
    for (let d = 0; d <= span; d += step)
      ticks.push(midnight(toDay(Date.parse(start) + d * DAY, "UTC"), zone));
    return inside(ticks);
  }
  const months = span / 30.44;
  const step =
    grain === "year" ? 12 : ([1, 2, 3, 6, 12].find((each) => months / each <= count) ?? 12);
  const years = Math.max(1, Math.ceil(months / 12 / count));
  const ticks: number[] = [];
  const firstYear = Number(start.slice(0, 4));
  for (let y = firstYear; y <= Number(end.slice(0, 4)); y += step === 12 ? years : 1)
    for (let m = 0; m < 12; m += step) ticks.push(midnight(`${pad(y, 4)}-${pad(m + 1)}-01`, zone));
  return inside(ticks);
}

/**
 * How numbers read along the axis: short, and without a currency or unit on every line. The
 * caption says that once, above the axis.
 */
export function readValues(
  values: readonly number[],
  options: FormatValueOptions,
  settings: FormatSettings,
): { tick: (value: number) => string; caption: string | undefined } {
  const top = values.reduce((most, value) => Math.max(most, Math.abs(value)), 0);
  const plain = options.type === "currency" || options.type === "unit";
  const tick = (value: number) =>
    minus(
      formatValue(
        options.type === "unit" ? resolveFormat(value, options, settings).shown : value,
        {
          type: plain ? "number" : options.type,
          locale: options.locale,
          compact: options.type !== "percent" && top >= 10_000,
        },
        settings,
      ),
    );
  if (options.type === "currency") return { tick, caption: options.currency ?? settings.currency };
  if (options.type === "unit") {
    const { locale, format, shown } = resolveFormat(2, options, settings);
    const caption = new Intl.NumberFormat(locale, { ...format, unitDisplay: "long" })
      .formatToParts(shown)
      .find((part) => part.type === "unit")?.value;
    return { tick, caption };
  }
  return { tick, caption: undefined };
}
