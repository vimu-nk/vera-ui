import { WarningOctagon } from "@phosphor-icons/react";
import { dot } from "@tanstack/charts";
import type { ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { writeCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { type ChartX, readAxis } from "./axis";
import type { CartesianProps } from "./cartesian";
import { controlChartWords } from "./chart.words";
import { dotStyle, LinePlot } from "./line-chart";
import { writers } from "./words";

export interface ControlLimits {
  /** The lowest that still counts as normal. */
  low?: number;
  /** The usual value. */
  middle: number;
  /** The highest that still counts as normal. */
  high?: number;
}

/** A value that the limits would not expect. */
export interface ControlSignal {
  index: number;
  value: number;
  /** `outside` a limit, or part of a long `run` on one side of the middle. */
  kind: "outside" | "run";
}

export interface ControlChartProps<Row>
  extends Omit<CartesianProps<Row>, "series" | "references" | "tooltip"> {
  /** The field with the measure. */
  value: keyof Row & string;
  /** In Title Case: "Moves per Hour". */
  name: string;
  /**
   * The normal limits, when they are agreed: 2 to 8 °C. Left out, Vera works them out from how
   * much the values move from one to the next.
   */
  limits?: ControlLimits;
  /** Works the limits out from the first so many values, from before a change. @default all */
  baseline?: number;
  /** How many in a row on one side of the middle count as a signal. 0 for none. @default 8 */
  run?: number;
  /** How many signals the list shows before it counts the rest. @default 4 */
  listed?: number;
}

/**
 * The limits of normal variation: the average, and 2.66 times the average step from one value to
 * the next on both sides (an XmR chart, after Wheeler).
 */
export function controlLimits(values: readonly number[]): ControlLimits {
  const middle = values.reduce((sum, value) => sum + value, 0) / (values.length || 1);
  const steps = values.slice(1).map((value, i) => Math.abs(value - (values[i] as number)));
  const reach = (2.66 * steps.reduce((sum, step) => sum + step, 0)) / (steps.length || 1);
  return { low: middle - reach, middle, high: middle + reach };
}

export function controlSignals(
  values: readonly (number | null)[],
  limits: ControlLimits,
  run = 8,
): ControlSignal[] {
  const out: ControlSignal[] = [];
  const known = values.flatMap((value, index) => (value === null ? [] : [{ value, index }]));
  const sideOf = (value: number) => Math.sign(value - limits.middle);
  let start = 0;
  known.forEach(({ value, index }, i) => {
    if (sideOf(value) !== sideOf((known[start] as { value: number }).value)) start = i;
    let end = i;
    while (end + 1 < known.length && sideOf(known[end + 1]?.value as number) === sideOf(value))
      end += 1;
    const outside =
      (limits.high !== undefined && value > limits.high) ||
      (limits.low !== undefined && value < limits.low);
    if (outside) out.push({ index, value, kind: "outside" });
    // The whole run is marked, from the value where it started.
    else if (run > 0 && sideOf(value) !== 0 && end - start + 1 >= run)
      out.push({ index, value, kind: "run" });
  });
  return out;
}

/**
 * A measure with the limits of what is normal for it. Values outside are marked, and so is a long
 * run on one side, so people act on real changes and leave the usual ups and downs alone.
 */
export function ControlChart<Row>({
  value,
  name,
  limits: given,
  baseline,
  run = 8,
  listed = 4,
  className,
  ...props
}: ControlChartProps<Row>): ReactElement {
  const words = useWords("controlChart", controlChartWords);
  const settings = useFormat();
  const { data, x, format = {} } = props;
  const values = data.map((row) => {
    const own = row[value];
    return own === null || own === undefined || own === "" ? null : Number(own);
  });
  const known = values.filter((each): each is number => each !== null);
  const limits = given ?? controlLimits(known.slice(0, baseline));
  const signals = controlSignals(values, limits, run);
  const outside = signals.filter((signal) => signal.kind === "outside");
  const runs = signals.filter((signal) => signal.kind === "run");
  const { full } = writers(format, settings);
  const axis = readAxis(
    data.map((row) => row[x] as ChartX),
    settings,
  );
  const idOf = (index: number) => {
    const place = data[index]?.[x] as ChartX;
    return place instanceof Date ? place.toISOString() : String(place);
  };
  const ids = new Map(signals.map((signal) => [idOf(signal.index), signal.kind]));
  const latest = runs.at(-1);
  const place = (index: number) => data[index]?.[x] as ChartX;
  // Counts back from the end of the last run, also over values that are outside the limits.
  let first = latest?.index ?? 0;
  let long = latest ? 1 : 0;
  for (let i = first - 1; latest && i >= 0; i -= 1) {
    const value = values[i];
    if (value === null || value === undefined) continue;
    if (value > limits.middle !== latest.value > limits.middle) break;
    first = i;
    long += 1;
  }
  const sentence =
    signals.length === 0
      ? words.allWithin(known.length)
      : [
          outside.length > 0 &&
            words.outside(outside.length, writeCount(outside.length, settings.locale)),
          latest &&
            (latest.value > limits.middle ? words.runAbove : words.runBelow)(
              long,
              axis.spoken(place(first)),
            ),
        ]
          .filter(Boolean)
          .join(" ");
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <LinePlot
        {...props}
        series={[{ key: value, name, color: 1 }]}
        endValues={false}
        sentence={sentence}
        references={[
          ...(limits.high === undefined
            ? []
            : [{ label: words.upperLimit, at: limits.high, tone: "danger" as const }]),
          { label: words.average, at: limits.middle },
          ...(limits.low === undefined
            ? []
            : [{ label: words.lowerLimit, at: limits.low, tone: "danger" as const }]),
        ]}
        over={(points) => {
          const of = (kind: ControlSignal["kind"]) =>
            points.filter((point) => point.value !== null && ids.get(point.row.id) === kind);
          return [
            dot(
              points.filter((point) => point.value !== null && !ids.has(point.row.id)),
              {
                ...dotStyle,
                id: "readings",
                r: 2.5,
                strokeWidth: 0,
                fill: "var(--vera-color-chart-categorical-01)",
              },
            ),
            dot(of("run"), {
              ...dotStyle,
              id: "runs",
              r: 4,
              fill: "var(--vera-plot-surface)",
              stroke: "var(--vera-color-support-warning-icon)",
            }),
            dot(of("outside"), {
              ...dotStyle,
              id: "outside",
              r: 6,
              fill: "var(--vera-drawing-bad)",
            }),
          ];
        }}
      />
      {outside.length > 0 && (
        <ul
          aria-label={words.outsideLimits}
          className="flex flex-wrap gap-x-4 gap-y-1 type-label-01"
        >
          {outside.slice(-listed).map((signal) => {
            const high = limits.high !== undefined && signal.value > limits.high;
            const edge = (high ? limits.high : limits.low) as number;
            return (
              <li key={signal.index} className="flex items-center gap-1.5 text-plot-series-text">
                <Icon icon={WarningOctagon} size={14} weight="fill" className="text-drawing-bad" />
                <span className="font-medium">
                  {axis.short(data[signal.index]?.[x] as ChartX, true)}
                </span>
                <span className="text-plot-note tabular-nums">
                  {(high ? words.above : words.below)(
                    full(signal.value),
                    full(Math.abs(signal.value - edge)),
                  )}
                </span>
              </li>
            );
          })}
          {outside.length > listed && (
            <li className="text-plot-note">{words.earlier(outside.length - listed)}</li>
          )}
        </ul>
      )}
    </div>
  );
}
