import type { Span } from "../schedule/items";
import { atHour, weekdayOf } from "../schedule/time-scale";

/** Open from one time to another on the same day, "08:00" to "17:00". "24:00" is midnight. */
export interface OpenTime {
  from: string;
  to: string;
}

/** 0 is Sunday, 6 is Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface SpecialDay {
  /** "2026-12-25" */
  day: string;
  /** In Title Case: "Christmas Day". */
  name: string;
  /** Closed all day when it is left out. */
  open?: readonly OpenTime[];
}

export interface WorkingWeek {
  /** A day that is left out, or has no times, is closed. */
  days: Partial<Record<Weekday, readonly OpenTime[]>>;
  /** Holidays and days with other hours. */
  special?: readonly SpecialDay[];
}

export const toHours = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  return hours + minutes / 60;
};

/** When a place is open on one day. */
export function openOn(
  week: WorkingWeek,
  day: string,
): { times: readonly OpenTime[]; special?: SpecialDay } {
  const special = week.special?.find((each) => each.day === day);
  return special
    ? { times: special.open ?? [], special }
    : { times: week.days[weekdayOf(day) as Weekday] ?? [] };
}

/** The open times of one day, as moments in a place. */
export const openSpans = (week: WorkingWeek, day: string, timeZone?: string): Span[] =>
  openOn(week, day).times.map((time) => ({
    from: atHour(day, toHours(time.from), timeZone),
    to: atHour(day, toHours(time.to), timeZone),
  }));

/** What is left between two moments once the open times are taken out. */
export function closedSpans(
  week: WorkingWeek,
  day: string,
  from: number,
  to: number,
  timeZone?: string,
): Span[] {
  const closed: Span[] = [];
  let edge = from;
  for (const span of openSpans(week, day, timeZone).sort((a, b) => a.from - b.from)) {
    if (span.from > edge) closed.push({ from: edge, to: Math.min(to, span.from) });
    edge = Math.max(edge, span.to);
  }
  if (edge < to) closed.push({ from: edge, to });
  return closed.filter((span) => span.to > span.from);
}

/** Hours open in a normal week. */
export const weekHours = (week: WorkingWeek): number =>
  Object.values(week.days).reduce(
    (sum, times) =>
      sum + (times ?? []).reduce((all, time) => all + toHours(time.to) - toHours(time.from), 0),
    0,
  );
