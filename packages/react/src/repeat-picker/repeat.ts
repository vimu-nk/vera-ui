import { addDays, addMonths, weekdayOf, weekStart } from "../schedule/time-scale";
import type { Weekday } from "../working-hours/hours";

export interface RepeatRule {
  /** Every one, two, three of the unit. */
  every: number;
  /** What it counts in. */
  unit: "day" | "week" | "month" | "year";
  /** For weeks: which days, 0 for Sunday. @default the day it starts on */
  on?: readonly Weekday[];
  /** For months: the same date ("on the 23rd") or the same weekday ("on the fourth Wednesday"). */
  by?: "date" | "weekday" | "last-day";
  /** The last day it can fall on. */
  until?: string;
  /** Or how many times it happens. */
  times?: number;
  /** Days that were taken out. */
  except?: readonly string[];
}

/** Which weekday of its month a day is: 1 to 4, or -1 when it is the last one. */
const placeInMonth = (day: string) => {
  const nth = Math.ceil(Number(day.slice(8)) / 7);
  return nth === 5 ? -1 : nth;
};

function nthWeekday(month: string, weekday: number, nth: number): string {
  const first = `${month}-01`;
  if (nth < 0) {
    const last = addDays(addMonths(first, 1), -1);
    return addDays(last, -((weekdayOf(last) - weekday + 7) % 7));
  }
  return addDays(first, ((weekday - weekdayOf(first) + 7) % 7) + (nth - 1) * 7);
}

/**
 * The days a rule falls on, from its first one, as plain days. A date that a month does not have
 * is left out there, as other calendars do.
 */
export function repeatDays(
  rule: RepeatRule,
  start: string,
  { from = start, to, limit = 366 }: { from?: string; to?: string; limit?: number } = {},
): string[] {
  const every = Math.max(1, Math.round(rule.every));
  const end = [rule.until, to].filter(Boolean).sort()[0] as string | undefined;
  const out: string[] = [];
  let count = 0;
  const take = (day: string): boolean => {
    if (day < start) return true;
    if (end && day > end) return false;
    count += 1;
    if (rule.times && count > rule.times) return false;
    if (day >= from && !rule.except?.includes(day)) out.push(day);
    return out.length < limit;
  };
  const weekday = weekdayOf(start);
  const days = rule.on?.length ? rule.on : [weekday as Weekday];
  // A rule that ends nowhere still has to stop: 20,000 steps is more than 50 years of days.
  for (let step = 0; step < 20_000; step += 1) {
    if (rule.unit === "day") {
      if (!take(addDays(start, step * every))) break;
    } else if (rule.unit === "week") {
      const week = addDays(weekStart(start), step * every * 7);
      const order = days.map((day) => (day + 6) % 7).sort((a, b) => a - b);
      if (!order.every((offset) => take(addDays(week, offset)))) break;
    } else {
      const month = addMonths(
        `${start.slice(0, 7)}-01`,
        step * every * (rule.unit === "year" ? 12 : 1),
      );
      const by = rule.by ?? "date";
      const day =
        by === "weekday"
          ? nthWeekday(month.slice(0, 7), weekday, placeInMonth(start))
          : by === "last-day"
            ? addDays(addMonths(month, 1), -1)
            : `${month.slice(0, 8)}${start.slice(8)}`;
      const exists = by !== "date" || month.slice(0, 7) === validMonth(day);
      if (exists ? !take(day) : Boolean(end && month > end)) break;
    }
  }
  return out;
}

/** The month a written date is really in: April 31 is in May, so it does not exist. */
const validMonth = (day: string) => {
  const [year, month, date] = day.split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, date)).toISOString().slice(0, 7);
};

const ORDINALS: Record<string, string> = { one: "st", two: "nd", few: "rd", other: "th" };
const ordinal = (n: number) =>
  `${n}${ORDINALS[new Intl.PluralRules("en", { type: "ordinal" }).select(n)]}`;
const NTH: Record<number, string> = {
  1: "first",
  2: "second",
  3: "third",
  4: "fourth",
  [-1]: "last",
};

const list = (words: readonly string[], locale: string) =>
  new Intl.ListFormat(locale, { type: "conjunction" }).format(words);

const MONDAY = "2026-12-21";

/** Reads a rule back as a sentence: "Every 2 weeks on Monday and Thursday, until June 30, 2027". */
export function describeRepeat(rule: RepeatRule, start: string, locale = "en-US"): string {
  const write = (day: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(Date.parse(day));
  const dayName = (day: number) => write(addDays(MONDAY, (day + 6) % 7), { weekday: "long" });
  const every = Math.max(1, Math.round(rule.every));
  const each = every === 1 ? `Every ${rule.unit}` : `Every ${every} ${rule.unit}s`;
  let where = "";
  if (rule.unit === "week") {
    const days = [...(rule.on?.length ? rule.on : [weekdayOf(start)])].sort(
      (a, b) => ((a + 6) % 7) - ((b + 6) % 7),
    );
    const key = days.join("");
    if (every === 1 && key === "12345") return finish("Every weekday");
    if (every === 1 && days.length === 7) return finish("Every day");
    where = ` on ${list(days.map(dayName), locale)}`;
  } else if (rule.unit === "month" || rule.unit === "year") {
    const inMonth = rule.unit === "year" ? ` of ${write(start, { month: "long" })}` : "";
    const by = rule.by ?? "date";
    where =
      by === "weekday"
        ? ` on the ${NTH[placeInMonth(start)]} ${dayName(weekdayOf(start))}${inMonth}`
        : by === "last-day"
          ? ` on the last day${inMonth}`
          : rule.unit === "year"
            ? ` on ${write(start, { day: "numeric", month: "long" })}`
            : ` on the ${ordinal(Number(start.slice(8)))}`;
  }
  return finish(each + where);

  function finish(text: string) {
    if (rule.until)
      return `${text}, until ${write(rule.until, { day: "numeric", month: "long", year: "numeric" })}`;
    if (rule.times) return `${text}, ${rule.times === 1 ? "once" : `${rule.times} times`}`;
    return text;
  }
}

const CODES = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

/** The rule as other calendars read it (iCalendar, RFC 5545): "FREQ=WEEKLY;INTERVAL=2;BYDAY=MO". */
export function toICalRule(rule: RepeatRule, start: string): string {
  const freq = { day: "DAILY", week: "WEEKLY", month: "MONTHLY", year: "YEARLY" }[rule.unit];
  const parts = [`FREQ=${freq}`];
  if (rule.every > 1) parts.push(`INTERVAL=${Math.round(rule.every)}`);
  const month = rule.unit === "year" ? `BYMONTH=${Number(start.slice(5, 7))}` : "";
  if (rule.unit === "week")
    parts.push(
      `BYDAY=${(rule.on?.length ? rule.on : [weekdayOf(start)]).map((d) => CODES[d]).join(",")}`,
    );
  else if (rule.by === "weekday")
    parts.push(
      ...[month, `BYDAY=${placeInMonth(start)}${CODES[weekdayOf(start)]}`].filter(Boolean),
    );
  else if (rule.by === "last-day") parts.push(...[month, "BYMONTHDAY=-1"].filter(Boolean));
  if (rule.until) parts.push(`UNTIL=${rule.until.replaceAll("-", "")}`);
  else if (rule.times) parts.push(`COUNT=${rule.times}`);
  return parts.join(";");
}
