import type { ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { EmptyValue } from "../formatted-value/formatted-value";
import { ExactText } from "../lib/exact";
import { plainSpaces, resolveLocale } from "../lib/locale";
import {
  type DateValue,
  daysBetween,
  formatAgo,
  formatDays,
  formatExact,
  isDayOnly,
  readDate,
  toDay,
  useNow,
} from "../lib/time";

export interface RelativeTimeProps {
  /**
   * When it happened, or will: a Date, or UTC text from your server ("2026-12-18T09:42:00Z").
   * A plain day ("2026-12-27"), such as a due date or a birthday, stays that day everywhere.
   * Nothing shows a dash.
   */
  date: DateValue | null | undefined;
  /**
   * `auto` says "5 min ago" for the last week and a date before that. `relative` always counts.
   * `time` shows only the clock, for lists under a heading that names the day. `exact` writes the date, time and UTC offset out, for records that must be exact. @default "auto"
   */
  format?: "auto" | "relative" | "time" | "exact";
  /** Turn off inside links and buttons. @default true */
  interactive?: boolean;
  locale?: string;
  /**
   * Shows the time as it is in this place: "America/New_York". Use the name of a place, never a fixed
   * offset, so daylight saving is right for each date. @default the FormatProvider's, else the
   * person's own
   */
  timeZone?: string;
  /** For tests and previews: the time to measure from. */
  now?: number;
  className?: string;
}

/**
 * How long ago something happened, kept up to date while the page is open. The exact date and
 * time, with its UTC offset, shows on hover, focus or tap. For everyday reading: audit logs should use `exact`.
 */
export function RelativeTime({
  date,
  format = "auto",
  interactive = true,
  locale,
  timeZone,
  now: fixedNow,
  className,
}: RelativeTimeProps): ReactElement {
  const ticking = useNow();
  const settings = useFormat();
  if (date === null || date === undefined || date === "")
    return <EmptyValue className={className} />;
  const plain = isDayOnly(date);
  const when = readDate(date);
  const now = fixedNow ?? ticking;
  const language = locale ?? settings.locale;
  const zone = timeZone ?? settings.timeZone;
  const exact = formatExact(date, language, zone);
  const machine = plain ? date : when.toISOString();
  if (format === "exact" || (format === "time" && plain)) {
    return (
      <time dateTime={machine} className={className}>
        {exact}
      </time>
    );
  }
  // Counted in calendar days where the time is shown, so a 23 or 25 hour day is still one day.
  const today = toDay(now, zone);
  const day = plain ? date : toDay(when, zone);
  const days = daysBetween(today, day);
  const old = Math.abs(days) >= 7;
  const sameYear = today.slice(0, 4) === day.slice(0, 4);
  const short =
    format === "time"
      ? new Intl.DateTimeFormat(resolveLocale(language), {
          hour: "numeric",
          minute: "2-digit",
          timeZone: zone,
        }).format(when)
      : format === "auto" && old
        ? new Intl.DateTimeFormat(resolveLocale(language), {
            day: "numeric",
            month: "short",
            year: sameYear ? undefined : "numeric",
            timeZone: plain ? "UTC" : zone,
          }).format(when)
        : plain
          ? formatDays(days, language)
          : formatAgo(when, now, language, zone);
  return (
    <time dateTime={machine} className={className}>
      <ExactText exact={exact} interactive={interactive} className="whitespace-nowrap">
        {plainSpaces(short)}
      </ExactText>
    </time>
  );
}
