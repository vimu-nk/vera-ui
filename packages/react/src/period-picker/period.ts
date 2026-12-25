import { periodDays } from "../data-table/periods";
import type { DatePeriod } from "../data-table/types";
import { firstWeekday } from "../lib/locale";
import { daysBetween } from "../lib/time";

/** Whole days, both included, as "2026-12-01". Days, not moments, so they never shift. */
export interface Period {
  from: string;
  to: string;
}

export type PeriodPreset =
  | "today"
  | "yesterday"
  | "last-7-days"
  | "last-30-days"
  | "last-90-days"
  | "last-12-months"
  | "this-week"
  | "last-week"
  | "this-month"
  | "last-month"
  | "this-quarter"
  | "last-quarter"
  | "this-year"
  | "last-year";

export type PeriodComparison = "none" | "previous" | "year";

export const PERIOD_NAMES: Record<PeriodPreset, string> = {
  today: "Today",
  yesterday: "Yesterday",
  "last-7-days": "Last 7 Days",
  "last-30-days": "Last 30 Days",
  "last-90-days": "Last 90 Days",
  "last-12-months": "Last 12 Months",
  "this-week": "This Week",
  "last-week": "Last Week",
  "this-month": "This Month",
  "last-month": "Last Month",
  "this-quarter": "This Quarter",
  "last-quarter": "Last Quarter",
  "this-year": "This Year",
  "last-year": "Last Year",
};

type Unit = "week" | "month" | "quarter" | "year";
const MONTHS: Record<Exclude<Unit, "week">, number> = { month: 1, quarter: 3, year: 12 };

const parts = (day: string) => day.split("-").map(Number) as [number, number, number];
const text = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);

export function addDays(day: string, count: number): string {
  const [y, m, d] = parts(day);
  return text(y, m - 1, d + count);
}

/** The same day some months on, or the last day of a shorter month. */
export function addMonths(day: string, count: number): string {
  const [y, m, d] = parts(day);
  const last = new Date(Date.UTC(y, m + count, 0)).getUTCDate();
  return text(y, m - 1 + count, Math.min(d, last));
}

const isMonthEnd = (day: string) => addDays(day, 1).endsWith("-01");
const earlier = (a: string, b: string) => (a < b ? a : b);

/** The days a preset means today. "This Month" stops at today, because the rest is not here yet. */
export function presetPeriod(preset: PeriodPreset, today: string, locale?: string): Period {
  const [, count, unit] = /^last-(\d+)-(days|months)$/.exec(preset) ?? [];
  if (count && unit === "days") return { from: addDays(today, 1 - Number(count)), to: today };
  if (count) return { from: addDays(addMonths(today, -Number(count)), 1), to: today };
  const [from, to] = periodDays(preset as DatePeriod, today, locale);
  return { from, to: earlier(to, today) };
}

function endOf(from: string, unit: Unit): string {
  return unit === "week" ? addDays(from, 6) : addDays(addMonths(from, MONTHS[unit]), -1);
}

/** The calendar unit that a period starts with: a month, or the part of it up to today. */
function unitOf(period: Period, today: string, locale?: string, preset?: string): Unit | null {
  const [, month, day] = parts(period.from);
  const named = /-(week|month|quarter|year)$/.exec(preset ?? "")?.[1] as Unit | undefined;
  const starts: [Unit, boolean][] = [
    ["month", day === 1],
    ["quarter", day === 1 && month % 3 === 1],
    ["year", day === 1 && month === 1],
    ["week", new Date(period.from).getUTCDay() === firstWeekday(locale)],
  ];
  const fits = ([unit, begins]: [Unit, boolean]) =>
    begins &&
    (period.to === endOf(period.from, unit) ||
      // The first days of a month are also the first of a quarter, so only a preset can say.
      (unit === named && period.to === today));
  const known = starts.find((each) => each[0] === named);
  if (known && fits(known)) return known[0];
  return starts.find(fits)?.[0] ?? null;
}

const shift = (day: string, unit: Unit, by: number) =>
  unit === "week" ? addDays(day, 7 * by) : addMonths(day, MONTHS[unit] * by);

/** One period back or on: from December to November, or 30 days to the 30 before them. */
export function stepPeriod(
  period: Period,
  by: -1 | 1,
  today: string,
  { locale, preset }: { locale?: string; preset?: string } = {},
): Period {
  const unit = unitOf(period, today, locale, preset);
  if (unit) {
    const from = shift(period.from, unit, by);
    return { from, to: earlier(endOf(from, unit), today) };
  }
  const long = daysBetween(period.from, period.to) + 1;
  return { from: addDays(period.from, long * by), to: addDays(period.to, long * by) };
}

/**
 * What a period is compared with. A month so far is compared with the same days of the month
 * before, so the first ten days never race against a whole month.
 */
export function comparedPeriod(
  period: Period,
  comparison: PeriodComparison,
  today: string,
  { locale, preset }: { locale?: string; preset?: string } = {},
): Period | null {
  if (comparison === "none") return null;
  if (comparison === "year") {
    const to = addMonths(period.to, -12);
    return {
      from: addMonths(period.from, -12),
      // February 2027 is compared with all 29 days of a leap year's.
      to:
        isMonthEnd(period.to) && period.from.endsWith("-01")
          ? endOf(`${to.slice(0, 7)}-01`, "month")
          : to,
    };
  }
  const unit = unitOf(period, today, locale, preset);
  const long = daysBetween(period.from, period.to);
  if (!unit) return { from: addDays(period.from, -long - 1), to: addDays(period.from, -1) };
  const from = shift(period.from, unit, -1);
  const end = endOf(from, unit);
  const whole = period.to === endOf(period.from, unit);
  return { from, to: whole ? end : earlier(addDays(from, long), end) };
}
