import { toDay, toInstant } from "../lib/time";

const DAY = 86_400_000;
export const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

const pad = (n: number) => String(n).padStart(2, "0");

/** The plain day that many days later: `addDays("2026-12-27", 7)`. */
export const addDays = (day: string, by: number): string =>
  new Date(Date.parse(day) + by * DAY).toISOString().slice(0, 10);

/** 0 for Sunday to 6 for Saturday. */
export const weekdayOf = (day: string): number => new Date(day).getUTCDay();

/** The first day of the week a day is in. `starts` is 1 for Monday. */
export const weekStart = (day: string, starts = 1): string =>
  addDays(day, -((weekdayOf(day) - starts + 7) % 7));

/** The earlier of two plain days, and the later one. */
export const earlier = (a: string, b: string): string => (a < b ? a : b);
export const later = (a: string, b: string): string => (a > b ? a : b);

export const monthStart = (day: string): string => `${day.slice(0, 7)}-01`;

/** The same day in another month, or the last one when that month is shorter. */
export function addMonths(day: string, by: number): string {
  const [year, month, date] = day.split("-").map(Number) as [number, number, number];
  const last = new Date(Date.UTC(year, month + by, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + by, Math.min(date, last))).toISOString().slice(0, 10);
}

/** The moment `hours` after midnight on the clock of a place. 24 is the next midnight. */
export function atHour(day: string, hours: number, timeZone?: string): number {
  if (hours >= 24) return toInstant(addDays(day, 1), "00:00", timeZone).getTime();
  return toInstant(
    day,
    `${pad(Math.floor(hours))}:${pad(Math.round((hours % 1) * 60))}`,
    timeZone,
  ).getTime();
}

/** One day on the ruler, or the part of it that is shown. */
export interface ScaleDay {
  day: string;
  from: number;
  to: number;
  /** Where it starts, in pixels. */
  x: number;
  width: number;
}

export interface ScaleTick {
  at: number;
  x: number;
}

export interface TimeScale {
  days: readonly ScaleDay[];
  from: number;
  to: number;
  width: number;
  timeZone: string | undefined;
  /** The place of a moment, in pixels. Hours that are not shown fold into the edge of their day. */
  x: (at: number) => number;
  /** The moment at a place. */
  at: (x: number) => number;
  /** True when some of it can be seen. */
  shows: (from: number, to: number) => boolean;
}

/**
 * Lays days side by side on one ruler. Each day is measured on the clock of its place, so a day
 * of 23 or 25 hours keeps its notches in the right spots, and nights can be left out.
 */
export function makeScale({
  from,
  days,
  hours = [0, 24],
  width,
  timeZone,
}: {
  from: string;
  days: number;
  hours?: readonly [number, number];
  width: number;
  timeZone?: string;
}): TimeScale {
  const each = width / days;
  const list = Array.from({ length: days }, (_, i): ScaleDay => {
    const day = addDays(from, i);
    return {
      day,
      from: atHour(day, hours[0], timeZone),
      to: atHour(day, hours[1], timeZone),
      x: i * each,
      width: each,
    };
  });
  const first = list[0] as ScaleDay;
  const last = list[list.length - 1] as ScaleDay;
  const x = (at: number) => {
    for (const day of list) {
      if (at < day.from) return day.x;
      if (at < day.to) return day.x + ((at - day.from) / (day.to - day.from)) * day.width;
    }
    return width;
  };
  return {
    days: list,
    from: first.from,
    to: last.to,
    width,
    timeZone,
    x,
    at: (px) => {
      const day = list[Math.max(0, Math.min(list.length - 1, Math.floor(px / each)))] ?? first;
      const share = Math.max(0, Math.min(1, (px - day.x) / day.width));
      return day.from + share * (day.to - day.from);
    },
    shows: (a, b) => list.some((day) => a < day.to && b > day.from),
  };
}

/** The notches of one day: as many as leave room for their words. */
export function dayTicks(day: ScaleDay, room: number, timeZone?: string): ScaleTick[] {
  const hours = (day.to - day.from) / HOUR;
  const step = [0.5, 1, 2, 3, 4, 6].find((each) => (each / hours) * day.width >= room);
  if (!step) return [];
  const ticks: ScaleTick[] = [];
  const seen = new Set<number>();
  for (let hour = 0; hour < 24; hour += step) {
    const at = atHour(day.day, hour, timeZone);
    if (at < day.from || at >= day.to || seen.has(at)) continue;
    seen.add(at);
    ticks.push({ at, x: day.x + ((at - day.from) / (day.to - day.from)) * day.width });
  }
  return ticks;
}

/** Moves a moment to the nearest step on the clock of its place, such as a quarter of an hour. */
export function snapTo(at: number, minutes: number, timeZone?: string): number {
  const midnight = atHour(toDay(at, timeZone), 0, timeZone);
  const step = minutes * MINUTE;
  return midnight + Math.round((at - midnight) / step) * step;
}

/** The same time of day, that many days later, also when the clocks change in between. */
export function shiftDays(at: number, days: number, timeZone?: string): number {
  if (days === 0) return at;
  const day = toDay(at, timeZone);
  const clock = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(at);
  return toInstant(addDays(day, days), clock, timeZone).getTime();
}
