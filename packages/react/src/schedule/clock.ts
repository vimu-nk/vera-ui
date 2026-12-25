import { useMemo } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { plainSpaces, resolveLocale } from "../lib/locale";
import { isDayOnly, toDay, utcOffset } from "../lib/time";
import { isAllDay, type ScheduleItem, spanOf } from "./items";
import { MINUTE } from "./time-scale";

/** AM or PM at the end of a time, with the space before it. */
const HALF = /\s?[ap]\.?m\.?$/i;

export interface Clock {
  locale: string;
  timeZone: string | undefined;
  /** How it writes hours, so fields beside it can do the same. */
  hourCycle: 12 | 24;
  /** "9:30 AM", or "09:30" on a 24-hour clock */
  time: (at: number) => string;
  /** The same on a ruler, where a whole hour stays short: "9 AM", "9:30 AM", "09:00". */
  mark: (at: number) => string;
  /** "9:30 to 11:00 AM" */
  times: (from: number, to: number) => string;
  /** The same for hours that belong to no day, written "09:00": "9 to 11:30 AM", "09:00 to 17:00". */
  hours: (from: string, to: string) => string;
  /** "Wed 23" */
  day: (day: string) => string;
  /** "Wednesday, December 23" */
  longDay: (day: string) => string;
  /** "Dec 23" */
  shortDay: (day: string) => string;
  weekday: (day: string, width?: "short" | "long") => string;
  /** "December 2026" */
  month: (day: string) => string;
  /** "Dec" */
  shortMonth: (day: string) => string;
  /** "December 21 to 27, 2026" */
  range: (first: string, last: string) => string;
  /** "America/New_York, UTC-5" */
  zone: (at: number) => string;
  /** "1 h 30 min" */
  length: (minutes: number) => string;
  /** When something is, in full: "Wednesday, December 23, 9:30 to 11:00 AM". */
  when: (item: Pick<ScheduleItem, "start" | "end">) => string;
}

/** "1 h 30 min", "45 min", "2 days". */
export function writeLength(minutes: number): string {
  const all = Math.round(minutes);
  if (all >= 2880 && all % 1440 === 0) return `${all / 1440} days`;
  const hours = Math.floor(all / 60);
  const rest = all % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** "9 AM" for "9:00 AM". A 24-hour clock keeps its zeros. */
const whole = (time: string): string => time.replace(/:00(?=\s[ap]\.?m)/i, "");

/** "9:30 to 11:00 AM": the half of the day is said once. */
function span(first: string, last: string): string {
  const half = HALF.exec(last)?.[0];
  return `${half && first.endsWith(half) ? first.slice(0, -half.length) : first} to ${last}`;
}

/** Everything a schedule writes about time, in one language and one time zone. */
export function makeClock(locale: string, timeZone?: string): Clock {
  const write = (options: Intl.DateTimeFormatOptions, zone = "UTC") =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: zone });
  const local = timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const time = write({ hour: "numeric", minute: "2-digit" }, local);
  const day = write({ weekday: "short", day: "numeric" });
  const long = write({ weekday: "long", day: "numeric", month: "long" });
  const short = write({ day: "numeric", month: "short" });
  const names = { short: write({ weekday: "short" }), long: write({ weekday: "long" }) };
  const month = write({ month: "long", year: "numeric" });
  const brief = write({ month: "short" });
  const full = write({ day: "numeric", month: "long", year: "numeric" });
  const plain = (text: string) => text.replace(/,/g, "");
  const clockAt = (at: number) => plainSpaces(time.format(at));
  const hour = write({ hour: "numeric", minute: "2-digit" });
  const hourAt = (at: string) => whole(plainSpaces(hour.format(Date.parse(`2026-01-01T${at}Z`))));
  // English says the weekday first, also where `Intl` writes "23 Wed".
  const weekdayFirst = /^en\b/.test(locale);
  const clock: Clock = {
    locale,
    timeZone,
    hourCycle: time.resolvedOptions().hour12 ? 12 : 24,
    time: clockAt,
    mark: (at) => whole(clockAt(at)),
    times: (from, to) => span(clockAt(from), clockAt(to)),
    // Hours that reach the next day say both halves: "10 PM to 6 AM".
    hours: (from, to) =>
      to <= from || to === "24:00"
        ? `${hourAt(from)} to ${hourAt(to)}`
        : span(hourAt(from), hourAt(to)),
    day: (at) =>
      weekdayFirst
        ? `${names.short.format(Date.parse(at))} ${Number(at.slice(8, 10))}`
        : plain(day.format(Date.parse(at))),
    longDay: (at) => long.format(Date.parse(at)),
    shortDay: (at) => short.format(Date.parse(at)),
    weekday: (at, width = "short") => names[width].format(Date.parse(at)),
    month: (at) => month.format(Date.parse(at)),
    shortMonth: (at) => brief.format(Date.parse(at)),
    range: (first, last) =>
      first === last
        ? full.format(Date.parse(first))
        : full.formatRange(Date.parse(first), Date.parse(last)).replace(/\s*–\s*/, " to "),
    zone: (at) => `${local.replaceAll("_", " ")}, ${utcOffset(at, local)}`,
    length: writeLength,
    when: (item) => {
      const { from, to } = spanOf(item, timeZone);
      const first = toDay(from, timeZone);
      const last = toDay(to - 1, timeZone);
      if (isDayOnly(item.start))
        return first === last
          ? `${clock.longDay(first)}, all day`
          : `${clock.longDay(first)} to ${clock.longDay(last)}`;
      return first === last || to - from <= 720 * MINUTE
        ? `${clock.longDay(first)}, ${clock.times(from, to)}`
        : `${clock.longDay(first)}, ${clock.time(from)} to ${clock.longDay(last)}, ${clock.time(to)}`;
    },
  };
  return clock;
}

export function useClock(timeZone?: string): Clock {
  const settings = useFormat();
  const zone = timeZone ?? settings.timeZone;
  const locale = resolveLocale(settings.locale);
  return useMemo(() => makeClock(locale, zone), [locale, zone]);
}

/** Says where something is: "Brake Check, Wednesday, December 23, 9:30 to 11:00 AM". */
export const describeItem = (item: ScheduleItem, clock: Clock): string =>
  [
    item.title,
    item.note,
    clock.when(item),
    item.state === "actual" ? "started" : undefined,
    isAllDay(item) || !item.locked ? undefined : "locked",
  ]
    .filter(Boolean)
    .join(", ");
