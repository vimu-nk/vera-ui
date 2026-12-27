import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { firstWeekday, resolveLocale } from "../lib/locale";
import { formatExact } from "../lib/time";
import { useWords } from "../lib/use-words";
import { appears, inTurn } from "./appear";
import { readValues } from "./axis";
import { calendarHeatmapWords, chartWords } from "./chart.words";
import { Drawing, type DrawnChartProps, useDrawn } from "./drawing";
import { drawnModel } from "./model";
import type { Readout } from "./plot";
import { StepKey, stepFill, stepScale } from "./step-scale";
import { writers } from "./words";

export interface CalendarHeatmapProps extends DrawnChartProps {
  /** A value for each day, "2026-12-27". Days that are left out have no data. */
  days: readonly { date: string; value: number | null }[];
  /** The first month, "2026-01". @default the month of the first day */
  from?: string;
  /** The last month. @default the month of the last day */
  to?: string;
  /** What the values are, in Title Case: "Absences". */
  valueLabel?: string;
  /** Days that stand out for another reason, with that reason: public holidays. */
  marked?: Readonly<Record<string, string>>;
  /** `diverging` colors both ways from a middle. @default "sequential" */
  scale?: "sequential" | "diverging";
  /** The middle of a diverging scale. */
  middle?: number;
  /** @default "above" */
  readout?: Readout;
  onSelect?: (date: string) => void;
}

const DAY = 86_400_000;
const text = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Each month's days in weeks that run down, so a month is a block and blocks can wrap. */
function monthsBetween(from: string, to: string, first: number) {
  const months: { id: string; days: { date: string; week: number; weekday: number }[] }[] = [];
  for (let at = from; at <= to; ) {
    const [y = 0, m = 1] = at.split("-").map(Number);
    const start = Date.UTC(y, m - 1, 1);
    const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const lead = (new Date(start).getUTCDay() - first + 7) % 7;
    months.push({
      id: at,
      days: Array.from({ length: count }, (_, i) => ({
        date: text(start + i * DAY),
        week: Math.floor((lead + i) / 7),
        weekday: (lead + i) % 7,
      })),
    });
    at = text(Date.UTC(y, m, 1)).slice(0, 7);
  }
  return months;
}

/**
 * A whole year as days, a block for each month. The blocks wrap, so a phone shows the same days
 * at the same size instead of a strip to scroll.
 */
export function CalendarHeatmap({
  label,
  days,
  from,
  to,
  valueLabel: givenValue,
  marked,
  scale: kind = "sequential",
  middle = 0,
  readout = "above",
  format = {},
  onSelect,
  className,
}: CalendarHeatmapProps): ReactElement {
  const words = useWords("calendarHeatmap", calendarHeatmapWords);
  const shared = useWords("chart", chartWords);
  const valueLabel = givenValue ?? shared.amount;
  const sorted = [...days].sort((a, b) => (a.date < b.date ? -1 : 1));
  const known = new Map(sorted.map((day) => [day.date, day.value]));
  const start = from ?? sorted[0]?.date.slice(0, 7) ?? "2026-01";
  const end = to ?? sorted.at(-1)?.date.slice(0, 7) ?? start;
  const { model, scope, settings } = useDrawn((s) => {
    const { short } = writers(format, s);
    const filled = sorted.filter((day) => day.value !== null) as { date: string; value: number }[];
    const top = filled.reduce<(typeof filled)[number] | undefined>(
      (a, b) => (!a || b.value > a.value ? b : a),
      undefined,
    );
    const long = new Intl.DateTimeFormat(resolveLocale(s.locale), {
      weekday: "long",
      timeZone: "UTC",
    });
    // Which weekday is highest on average is what most people look for.
    const week = new Map<string, { sum: number; count: number }>();
    for (const day of filled) {
      const name = long.format(Date.parse(day.date));
      const own = week.get(name) ?? { sum: 0, count: 0 };
      week.set(name, { sum: own.sum + day.value, count: own.count + 1 });
    }
    const busy = [...week].sort((a, b) => b[1].sum / b[1].count - a[1].sum / a[1].count)[0]?.[0];
    return drawnModel(
      {
        label,
        xLabel: shared.day,
        series: [{ key: "value", name: valueLabel }],
        rows: sorted.map((day) => ({
          id: day.date,
          label: formatExact(day.date, s.locale),
          values: { value: day.value },
        })),
        format,
        takeaway: top
          ? `${words.highest(short(top.value), formatExact(top.date, s.locale))} ${words.busiest(busy ?? "")}`
          : null,
      },
      s,
    );
  });
  const { full } = writers(format, settings);
  const locale = resolveLocale(settings.locale);
  const first = firstWeekday(settings.locale);
  const months = monthsBetween(start, end, first);
  const values = [...known.values()].filter((value): value is number => value !== null);
  const scale = stepScale(values, kind, middle);
  const { tick, caption } = readValues(scale.edges, format, settings);
  const years = start.slice(0, 4) !== end.slice(0, 4);
  const monthName = new Intl.DateTimeFormat(locale, {
    month: "short",
    year: years ? "numeric" : undefined,
    timeZone: "UTC",
  });
  const dayName = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const longDay = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const last = sorted.findLast((day) => day.value !== null)?.date;
  const shown = months.flatMap((month) => month.days);
  const open = shown.some((day) => (known.get(day.date) ?? null) === null);

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      readout={readout}
      rest={last}
      onSelect={onSelect}
      marks={shown.map(({ date }) => {
        const value = known.get(date) ?? null;
        return {
          id: date,
          title: longDay.format(Date.parse(date)),
          rows: [
            {
              key: "value",
              name: valueLabel,
              value: value === null ? null : full(value),
              amount: value,
              format,
            },
          ],
          footer: marked?.[date],
        };
      })}
    >
      {(active) => (
        <div className="flex flex-col gap-3">
          <div aria-hidden="true" className="flex flex-wrap gap-x-3 gap-y-4">
            <span className="grid shrink-0 grid-rows-7 gap-0.5 pt-5 type-helper-01 text-plot-tick">
              {Array.from({ length: 7 }, (_, i) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: always seven weekdays
                  key={i}
                  className="flex h-3.5 items-center"
                >
                  {/* January 4, 1970 was a Sunday. */}
                  {i % 2 === 0 && dayName.format((3 + first + i) * DAY)}
                </span>
              ))}
            </span>
            {months.map((month, m) => (
              <span key={month.id} className="flex flex-col">
                <span className="h-5 type-helper-01 text-plot-tick">
                  {monthName.format(Date.parse(`${month.id}-01`))}
                </span>
                <span
                  style={inTurn(m, months.length)}
                  className={cn("grid grid-flow-col grid-rows-7", appears)}
                >
                  {month.days.map((day) => {
                    const value = known.get(day.date) ?? null;
                    const why = marked?.[day.date];
                    return (
                      <span
                        key={day.date}
                        data-mark={day.date}
                        style={{ gridColumn: day.week + 1, gridRow: day.weekday + 1 }}
                        className="size-4 p-px"
                      >
                        <span
                          style={
                            value === null ? undefined : { backgroundColor: stepFill(scale, value) }
                          }
                          className={cn(
                            "relative block size-full rounded-[3px]",
                            value === null && "border border-dashed border-drawing-join/50",
                            active === day.date &&
                              "outline-2 outline-offset-1 outline-drawing-active",
                          )}
                        >
                          {why && (
                            <span className="absolute inset-[4.5px] rounded-full bg-(--vera-plot-surface) outline-1 outline-drawing-active" />
                          )}
                        </span>
                      </span>
                    );
                  })}
                </span>
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
            <StepKey
              scale={scale}
              tick={tick}
              caption={caption ? `${valueLabel}, ${caption}` : valueLabel}
              active={active ? known.get(active) : null}
              empty={open ? shared.noData : undefined}
            />
            {marked && (
              <span
                aria-hidden="true"
                className="flex h-3 items-center gap-1.5 type-helper-01 text-plot-tick"
              >
                <span className="size-1.5 rounded-full bg-(--vera-plot-surface) outline-1 outline-drawing-active" />
                {words.markedDay}
              </span>
            )}
          </div>
        </div>
      )}
    </Drawing>
  );
}
