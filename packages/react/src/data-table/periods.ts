import { firstWeekday } from "../lib/locale";
import type { DatePeriod } from "./types";
import type { filterWords } from "./words";

/** The word for each period, for the middle of a sentence: "is during this month". */
export const PERIOD_WORDS = {
  today: "today",
  yesterday: "yesterday",
  tomorrow: "tomorrow",
  "this-week": "thisWeek",
  "last-week": "lastWeek",
  "next-week": "nextWeek",
  "this-month": "thisMonth",
  "last-month": "lastMonth",
  "next-month": "nextMonth",
  "this-quarter": "thisQuarter",
  "last-quarter": "lastQuarter",
  "next-quarter": "nextQuarter",
  "this-year": "thisYear",
  "last-year": "lastYear",
} as const satisfies Record<DatePeriod, keyof typeof filterWords>;
export const PERIODS = Object.keys(PERIOD_WORDS) as readonly DatePeriod[];

/**
 * The first and last day of a period, both included, as "2026-12-27". Give the same answer on
 * your server when it does the filtering. Days are plain calendar days, with no time zone.
 */
export function periodDays(
  period: DatePeriod,
  today: string,
  locale?: string,
): [from: string, to: string] {
  const [y = 0, m = 1, d = 1] = today.split("-").map(Number);
  const text = (year: number, month: number, day: number) =>
    new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
  const [which, unit] = period.split("-") as [string, string | undefined];
  const step = { last: -1, yesterday: -1, next: 1, tomorrow: 1 }[which] ?? 0;
  const month = m - 1;
  switch (unit) {
    case "week": {
      const weekday = new Date(Date.UTC(y, month, d)).getUTCDay();
      const start = d - ((weekday - firstWeekday(locale) + 7) % 7) + step * 7;
      return [text(y, month, start), text(y, month, start + 6)];
    }
    case "month":
      return [text(y, month + step, 1), text(y, month + step + 1, 0)];
    case "quarter": {
      const start = month - (month % 3) + step * 3;
      return [text(y, start, 1), text(y, start + 3, 0)];
    }
    case "year":
      return [text(y + step, 0, 1), text(y + step, 11, 31)];
    default:
      return [text(y, month, d + step), text(y, month, d + step)];
  }
}
