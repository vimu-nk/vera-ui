import { useSyncExternalStore } from "react";
import { plainSpaces, resolveLocale } from "./locale";

/** One clock for the whole page, so a hundred relative times share a single timer. */
const TICK = 15_000;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let current = Date.now();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (!timer) {
    current = Date.now();
    timer = setInterval(() => {
      current = Date.now();
      for (const each of listeners) each();
    }, TICK);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

function snapshot(): number {
  // Nothing is ticking yet, so the stored time may be old.
  if (!timer && Date.now() - current > 1000) current = Date.now();
  return current;
}

/** The current time, refreshed every 15 seconds, so relative times stay true. */
export function useNow(): number {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/** A moment, or a plain day such as "2026-12-27" that is the same day everywhere. */
export type DateValue = Date | number | string;

const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const DAY = 86_400_000;

/** True for a plain day, "2026-12-27", which has no time and must never shift between zones. */
export function isDayOnly(date: unknown): date is string {
  return typeof date === "string" && DAY_ONLY.test(date);
}

let warned = false;

/** Reads a date from an app. Text with a time must say its offset, or readers would disagree. */
export function readDate(date: DateValue): Date {
  if (
    typeof date === "string" &&
    !warned &&
    /T\d|\d:\d/.test(date) &&
    !/(Z|[+-]\d{2}:?\d{2}|UTC|GMT)$/i.test(date.trim())
  ) {
    warned = true;
    console.warn(
      `Vera UI: "${date}" has a time but no UTC offset, so it means a different moment in each time zone. Send UTC ("…Z") from your server.`,
    );
  }
  return new Date(date);
}

/** The calendar day where the person is, or in `timeZone`, as "2026-12-27". */
export function toDay(date: Date | number, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat("en-US-u-ca-gregory-nu-latn", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).formatToParts(date);
  const part = (type: string) => parts.find((each) => each.type === type)?.value ?? "";
  return `${part("year").padStart(4, "0")}-${part("month")}-${part("day")}`;
}

/** Whole calendar days from one day to another. Days are 23 or 25 hours long twice a year. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY);
}

/** The offset from UTC at that moment, as "UTC", "UTC+1" or "UTC-4". Follows daylight saving. */
export function utcOffset(date: Date | number, timeZone?: string): string {
  const name = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  const [, sign, hours, minutes] = /GMT([+-])(\d{2}):(\d{2})/.exec(name ?? "") ?? [];
  if (!sign || (hours === "00" && minutes === "00")) return "UTC";
  return `UTC${sign}${Number(hours)}${minutes === "00" ? "" : `:${minutes}`}`;
}

/**
 * The whole truth about a moment: "December 21, 2026 at 2:05 PM (UTC-5)", in the person's own
 * time zone or in `timeZone`. A plain day ("2026-12-27") is written without a time or an offset.
 */
export function formatExact(date: DateValue, locale?: string, timeZone?: string): string {
  const long = { day: "numeric", month: "long", year: "numeric" } as const;
  const language = resolveLocale(locale);
  if (isDayOnly(date))
    return new Intl.DateTimeFormat(language, { ...long, timeZone: "UTC" }).format(Date.parse(date));
  const when = readDate(date);
  const text = new Intl.DateTimeFormat(language, {
    ...long,
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(when);
  return `${plainSpaces(text)} (${utcOffset(when, timeZone)})`;
}

/**
 * The moment a clock shows `time` on `day` in a place: `toInstant("2026-12-27", "09:00",
 * "America/New_York")`. Send its `toISOString()` to your server. When the clocks go forward and skip
 * that time, it moves on by the skipped hour; when they go back and it comes twice, it is the
 * first one. This matches Temporal and iCalendar.
 */
export function toInstant(day: string, time: string, timeZone?: string): Date {
  const wall = Date.parse(`${day}T${time}Z`);
  if (Number.isNaN(wall))
    throw new RangeError(`Vera UI: "${day} ${time}" is not a day and a time.`);
  const zone = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  // The offsets on either side of any change that day.
  const before = wall - offsetAt(wall - DAY, zone);
  const after = wall - offsetAt(wall + DAY, zone);
  const fits = [before, after].filter((at) => at + offsetAt(at, zone) === wall);
  return new Date(fits.length > 0 ? Math.min(...fits) : before);
}

/** How far the clocks in a zone are ahead of UTC at a moment, in milliseconds. */
function offsetAt(at: number, timeZone: string): number {
  const [, sign, hours, minutes] = /UTC([+-])(\d+)(?::(\d+))?/.exec(utcOffset(at, timeZone)) ?? [];
  if (!sign) return 0;
  return (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes ?? 0)) * 60_000;
}

// British short forms read cleanest in English ("2 min ago", not "2 min. ago").
const relative = (lang: string) =>
  new Intl.RelativeTimeFormat(lang.startsWith("en") ? "en-GB" : lang, {
    numeric: "auto",
    style: "short",
  });

/** "today", "tomorrow", "in 12 days", "3 weeks ago", for a plain day. */
export function formatDays(days: number, locale?: string): string {
  const format = relative(resolveLocale(locale));
  const size = Math.abs(days);
  if (size < 14) return format.format(days, "day");
  if (size < 60) return format.format(Math.round(days / 7), "week");
  if (size < 365) return format.format(Math.round(days / 30.44), "month");
  return format.format(Math.round(days / 365.25), "year");
}

/** "just now", "2 min ago", "in 3 hr", "yesterday", in the page's language. */
export function formatAgo(
  date: Date | number,
  now: number = Date.now(),
  locale?: string,
  timeZone?: string,
): string {
  const seconds = Math.round((now - Number(date)) / 1000);
  const lang = resolveLocale(locale);
  if (Math.abs(seconds) < 30 && lang.startsWith("en")) return "just now";
  const format = relative(lang);
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.35, "week"],
    [12, "month"],
    [Number.POSITIVE_INFINITY, "year"],
  ];
  let value = seconds;
  for (const [size, unit] of steps) {
    if (unit === "day" && Math.abs(value) < size) {
      // People count days by the calendar: late on Sunday is "2 days ago" early on Tuesday.
      const days = daysBetween(toDay(now, timeZone), toDay(date, timeZone));
      if (days !== 0) return format.format(days, unit);
    }
    if (Math.abs(Math.round(value)) < size) return format.format(-Math.round(value), unit);
    value /= size;
  }
  return format.format(-Math.round(value), "year");
}

/** A plain day as the Calendar wants it: midnight on this device. */
export const toLocal = (day: string) => new Date(`${day}T00:00:00`);
export const fromLocal = (date: Date) =>
  `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
