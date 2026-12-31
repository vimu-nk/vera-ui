import type { ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { cn } from "../lib/cn";
import { firstWeekday, resolveLocale } from "../lib/locale";
import type { Clock } from "./clock";
import {
  dayTicks,
  monthStart,
  type ScaleDay,
  type ScaleTick,
  type TimeScale,
  weekdayOf,
} from "./time-scale";

/** The height of the ruler, so rows can start under it. */
export const RULER = 44;

/** Narrower than this, a day has no room for its own number. */
const DAY_ROOM = 22;
/** Narrower than this, not even weeks have. */
const WEEK_ROOM = 5.5;

/**
 * The hours with a label. Where "9:30 AM" would touch the next one, every other hour goes, and a
 * label that would run into the next day is left out.
 */
function labelTicks(day: ScaleDay, clock: Clock, timeZone?: string): ScaleTick[] {
  const ticks = dayTicks(day, 48, timeZone);
  const longest = Math.max(0, ...ticks.map((tick) => clock.mark(tick.at).length));
  const shown = longest > 5 ? dayTicks(day, longest * 7 + 10, timeZone) : ticks;
  return shown.filter((tick) => tick.x < day.x + day.width - Math.max(36, longest * 7));
}

/** The days that start a part of the ruler when it shows a long time: weeks, or months. */
function partsOf(
  scale: TimeScale,
  locale: string,
): { upper: ScaleDay[]; lower: ScaleDay[]; months: boolean } {
  const months = (scale.days[0]?.width ?? 0) < WEEK_ROOM;
  const first = firstWeekday(locale);
  const starts = (test: (day: ScaleDay) => boolean) =>
    scale.days.filter((day, i) => i === 0 || test(day));
  return {
    months,
    upper: starts((day) => (months ? day.day.endsWith("-01-01") : day.day.endsWith("-01"))),
    lower: starts((day) => (months ? day.day.endsWith("-01") : weekdayOf(day.day) === first)),
  };
}

/** The dark flag that hangs from the ruler: the same one that follows the pointer on charts. */
export function RulerFlag({
  x,
  children,
  moving,
  tone = "ink",
}: {
  x: number;
  children: string;
  /** It follows a drag, so it glides. */
  moving?: boolean;
  tone?: "ink" | "now";
}): ReactElement {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute bottom-0 left-0 z-10 flex h-5 -translate-x-1/2 items-center whitespace-nowrap rounded-[3px] px-1.5 type-label-01 tabular-nums",
        tone === "ink"
          ? "bg-tooltip-background text-tooltip-text"
          : "border border-schedule-now bg-schedule-background font-medium text-schedule-title",
        moving && "transition-[left] duration-fast-01 ease-out reduced-motion:transition-none",
      )}
      style={{ left: x }}
    >
      {children}
    </span>
  );
}

/** One row of days, and the hours under them where there is room. */
export function TimeRuler({
  scale,
  clock,
  today,
  now,
  flag,
  inset = 0,
}: {
  scale: TimeScale;
  clock: Clock;
  today: string;
  now: number;
  /** Follows a drag. */
  flag?: { x: number; words: string } | null;
  /** The width of the column with names, so long labels stay beside it while scrolling. */
  inset?: number;
}): ReactElement {
  const one = scale.days[0]?.width ?? 0;
  if (one < DAY_ROOM)
    return <LongRuler scale={scale} clock={clock} now={now} flag={flag} inset={inset} />;
  // The flag covers a label or two, and half a label is worse than none.
  const taken = flag ? flag.x : now >= scale.from && now < scale.to ? scale.x(now) : -100;
  // Half the flag and half a label.
  const near = flag ? flag.words.length * 3.4 + 28 : 42;
  const narrow = one < 74;
  const first = scale.days[0] as ScaleDay;
  const months = narrow
    ? scale.days.filter((day, i) => i === 0 || day.day === monthStart(day.day))
    : [];
  return (
    <div className="relative" style={{ width: scale.width, height: RULER }}>
      {months.map((month, i) => {
        const end = months[i + 1]?.x ?? scale.width;
        return (
          <div
            key={month.day}
            className="absolute top-0 h-5 border-schedule-line-strong border-s"
            style={{ left: month.x, width: end - month.x }}
          >
            <span
              className="sticky inline-block truncate px-2 type-label-01 font-medium leading-5 text-schedule-title"
              style={{ left: inset, maxWidth: "100%" }}
            >
              {end - month.x > 90 ? clock.month(month.day) : clock.shortDay(month.day)}
            </span>
          </div>
        );
      })}
      {scale.days.map((day) => {
        const isToday = day.day === today;
        if (narrow)
          return (
            <div
              key={day.day}
              className={cn(
                "absolute top-5 flex h-6 items-center justify-center border-schedule-line border-s type-label-01 tabular-nums",
                isToday ? "font-semibold text-schedule-title" : "text-schedule-text",
              )}
              style={{ left: day.x, width: day.width }}
            >
              <span
                className={cn(
                  isToday &&
                    "rounded-full bg-schedule-today px-1.5 leading-5 text-schedule-today-text",
                )}
              >
                {Number(day.day.slice(8))}
              </span>
              {day.width > 52 && <span className="ms-1">{clock.weekday(day.day)}</span>}
            </div>
          );
        const ticks = labelTicks(day, clock, scale.timeZone);
        return (
          <div
            key={day.day}
            className="absolute top-0 h-full border-schedule-line-strong border-s"
            style={{ left: day.x, width: day.width }}
          >
            <span
              className={cn(
                "sticky inline-flex h-5 items-center truncate px-2 type-label-01",
                isToday ? "font-semibold text-schedule-title" : "font-medium text-schedule-text",
              )}
              style={{ left: inset }}
            >
              {first.width > 220 ? clock.longDay(day.day) : clock.day(day.day)}
            </span>
            {ticks.map((tick) => (
              <span
                key={tick.at}
                className="absolute bottom-0 flex h-5 items-start whitespace-nowrap border-schedule-notch border-s ps-1 type-label-01 text-schedule-text tabular-nums"
                style={{ left: tick.x - day.x - (tick.x === day.x ? 1 : 0) }}
              >
                {Math.abs(tick.x + 18 - taken) > near && clock.mark(tick.at)}
              </span>
            ))}
          </div>
        );
      })}
      {now >= scale.from && now < scale.to && scale.shows(now, now + 1) && !flag && !narrow && (
        <RulerFlag x={Math.max(20, scale.x(now))} tone="now">
          {clock.time(now)}
        </RulerFlag>
      )}
      {flag && (
        <RulerFlag x={flag.x} moving>
          {flag.words}
        </RulerFlag>
      )}
    </div>
  );
}

/** The ruler for a long time: weeks under their months, or months under their years. */
function LongRuler({
  scale,
  clock,
  now,
  flag,
  inset,
}: {
  scale: TimeScale;
  clock: Clock;
  now: number;
  flag?: { x: number; words: string } | null;
  inset: number;
}): ReactElement {
  const { upper, lower, months } = partsOf(scale, clock.locale);
  const showsNow = now >= scale.from && now < scale.to && !flag;
  const nowX = scale.x(now);
  const taken = flag ? flag.x : showsNow ? nowX : -100;
  const ends = (list: ScaleDay[], i: number) => list[i + 1]?.x ?? scale.width;
  return (
    <div className="relative" style={{ width: scale.width, height: RULER }}>
      {upper.map((part, i) => (
        <div
          key={part.day}
          className="absolute top-0 h-5 border-schedule-line-strong border-s"
          style={{ left: part.x, width: ends(upper, i) - part.x }}
        >
          {ends(upper, i) - part.x > 34 && (
            <span
              className="sticky inline-block max-w-full truncate px-2 type-label-01 font-medium leading-5 text-schedule-title"
              style={{ left: inset }}
            >
              {months
                ? part.day.slice(0, 4)
                : ends(upper, i) - part.x > 108
                  ? clock.month(part.day)
                  : clock.shortMonth(part.day)}
            </span>
          )}
        </div>
      ))}
      {lower.map((part, i) => {
        const wide = ends(lower, i) - part.x;
        const middle = part.x + Math.min(wide, 30) / 2;
        return (
          <span
            key={part.day}
            className="absolute bottom-0 flex h-5 items-start border-schedule-notch border-s ps-1 type-label-01 text-schedule-text tabular-nums"
            style={{ left: part.x }}
          >
            {wide > 20 &&
              Math.abs(middle - taken) > 40 &&
              (months
                ? clock.shortMonth(part.day).slice(0, wide < 34 ? 1 : undefined)
                : Number(part.day.slice(8)))}
          </span>
        );
      })}
      {showsNow && (
        <RulerFlag x={Math.max(28, Math.min(scale.width - 28, nowX))} tone="now">
          {clock.shortDay(new Date(now).toISOString().slice(0, 10))}
        </RulerFlag>
      )}
      {flag && (
        <RulerFlag x={flag.x} moving>
          {flag.words}
        </RulerFlag>
      )}
    </div>
  );
}

/** The lines behind the rows: strong ones between days, light ones for hours. */
export function RulerLines({ scale }: { scale: TimeScale }): ReactElement {
  const { locale } = useFormat();
  if ((scale.days[0]?.width ?? 0) < DAY_ROOM) {
    const { upper, lower } = partsOf(scale, resolveLocale(locale));
    const strong = new Set(upper.map((part) => part.day));
    return (
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {[...upper, ...lower.filter((part) => !strong.has(part.day))].map((part) =>
          part.x === 0 ? null : (
            <span
              key={part.day}
              className={cn(
                "absolute inset-y-0 w-px",
                strong.has(part.day) ? "bg-schedule-line-strong" : "bg-schedule-line",
              )}
              style={{ left: part.x }}
            />
          ),
        )}
      </div>
    );
  }
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {scale.days.map((day, i) => (
        <span key={day.day}>
          {i > 0 && (
            <span
              className={cn(
                "absolute inset-y-0 w-px",
                // Side by side, narrow days would become bars. Only months stand out then.
                day.width < 74 && !day.day.endsWith("-01")
                  ? "bg-schedule-line"
                  : "bg-schedule-line-strong",
              )}
              style={{ left: day.x }}
            />
          )}
          {dayTicks(day, 48, scale.timeZone)
            .slice(1)
            .map((tick) => (
              <span
                key={tick.at}
                className="absolute inset-y-0 w-px bg-schedule-line"
                style={{ left: tick.x }}
              />
            ))}
        </span>
      ))}
    </div>
  );
}
