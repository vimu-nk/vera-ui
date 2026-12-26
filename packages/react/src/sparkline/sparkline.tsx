import type { ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { sparklineWords } from "./words";

export type SparklineTone = "default" | "success" | "warning" | "danger";

export interface SparklineProps {
  /** The values, oldest first. Nothing leaves a gap. */
  values: readonly (number | null)[];
  /** What it shows, for screen readers, in Title Case: "Orders Over 12 Months". */
  label: string;
  /** `win-loss` only says above or below zero. @default "line" */
  shape?: "line" | "area" | "bars" | "win-loss";
  /** @default "default" */
  tone?: SparklineTone;
  /** A dashed line to compare with. */
  target?: number;
  /** Marks the latest value. @default true */
  marker?: boolean;
  /** Draws the last bar lighter, because the period is not over. */
  unfinished?: boolean;
  /** Pixels, or leave it to fill its space. */
  width?: number;
  /** @default 32 */
  height?: number;
  /** How screen readers hear the values. */
  format?: FormatValueOptions;
  /** Hidden from screen readers, when the numbers are already beside it. */
  decorative?: boolean;
  className?: string;
}

const STROKE: Record<SparklineTone, string> = {
  default: "stroke-spark-line",
  success: "stroke-spark-success",
  warning: "stroke-spark-warning",
  danger: "stroke-spark-danger",
};
const FILL: Record<SparklineTone, string> = {
  default: "fill-spark-line",
  success: "fill-spark-success",
  warning: "fill-spark-warning",
  danger: "fill-spark-danger",
};
const BG: Record<SparklineTone, string> = {
  default: "bg-spark-line",
  success: "bg-spark-success",
  warning: "bg-spark-warning",
  danger: "bg-spark-danger",
};

/**
 * A chart the size of a word: the shape of a number's recent past, with no axes. It says "rising"
 * or "steady", never exact values, so keep the number beside it.
 */
export function Sparkline({
  values,
  label,
  shape = "line",
  tone = "default",
  target,
  marker = true,
  unfinished = false,
  width,
  height = 32,
  format,
  decorative = false,
  className,
}: SparklineProps): ReactElement {
  const settings = useFormat();
  const words = useWords("sparkline", sparklineWords);
  const known = values.filter((value): value is number => value !== null && !Number.isNaN(value));
  const bars = shape === "bars" || shape === "win-loss";
  const all = [...known, ...(target === undefined ? [] : [target]), ...(bars ? [0] : [])];
  const high = shape === "win-loss" ? 1 : Math.max(...all);
  const low = shape === "win-loss" ? -1 : Math.min(...all);
  // Room at the edges for the line's own thickness and its marker.
  const pad = bars ? 0 : 12;
  const y = (value: number) =>
    high === low ? 50 : pad + (1 - (value - low) / (high - low)) * (100 - pad * 2);
  const x = (i: number) => (values.length > 1 ? (i / (values.length - 1)) * 100 : 50);
  const last = values.findLastIndex((value) => value !== null);
  const latest = last < 0 ? undefined : (values[last] as number);

  // One path for each unbroken run of values.
  const runs: [number, number][][] = [];
  values.forEach((value, i) => {
    if (value === null) return;
    const point: [number, number] = [x(i), y(value)];
    if (i > 0 && values[i - 1] !== null && runs.length > 0) runs.at(-1)?.push(point);
    else runs.push([point]);
  });
  const line = runs.map((run) => `M${run.map((p) => p.join(" ")).join("L")}`).join("");
  const area = runs
    .map(
      (run) =>
        `M${run[0]?.[0]} 100L${run.map((p) => p.join(" ")).join("L")}L${run.at(-1)?.[0]} 100Z`,
    )
    .join("");

  const write = (value: number) => formatValue(value, format, settings);
  const spoken =
    latest === undefined
      ? words.none(label)
      : words.summary(label, write(latest), write(Math.min(...known)), write(Math.max(...known)));

  return (
    <span
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": spoken })}
      style={{ width, height }}
      className={cn("relative block", width === undefined && "w-full min-w-8", className)}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 size-full overflow-visible"
      >
        {bars
          ? values.map((value, i) => {
              if (value === null) return null;
              const slot = 100 / values.length;
              const amount = shape === "win-loss" ? Math.sign(value) : value;
              const zero = y(0);
              const top = Math.min(y(amount), zero);
              const tall = Math.max(Math.abs(y(amount) - zero), shape === "win-loss" ? 0 : 2);
              const latestBar = marker && i === last;
              return (
                <rect
                  // biome-ignore lint/suspicious/noArrayIndexKey: each bar is its place in time
                  key={i}
                  x={i * slot + slot * 0.12}
                  width={slot * 0.76}
                  y={top}
                  height={tall}
                  vectorEffect="non-scaling-stroke"
                  className={cn(
                    shape === "win-loss"
                      ? amount < 0
                        ? FILL.danger
                        : FILL.default
                      : latestBar
                        ? FILL[tone]
                        : cn(FILL[tone], marker && "opacity-45"),
                    latestBar &&
                      unfinished &&
                      cn("stroke-1 [fill-opacity:0.2] [stroke-dasharray:3_2]", STROKE[tone]),
                  )}
                />
              );
            })
          : [
              shape === "area" && (
                <path key="area" d={area} className={cn(FILL[tone], "opacity-12")} />
              ),
              <path
                key="line"
                d={line}
                vectorEffect="non-scaling-stroke"
                strokeWidth="1.75"
                strokeLinejoin="round"
                strokeLinecap="round"
                className={cn("fill-none", STROKE[tone])}
              />,
            ]}
        {target !== undefined && shape !== "win-loss" && (
          <line
            x1="0"
            x2="100"
            y1={y(target)}
            y2={y(target)}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="3 3"
            className="stroke-spark-target"
          />
        )}
      </svg>
      {marker && !bars && latest !== undefined && (
        <span
          style={{ left: `${x(last)}%`, top: `${y(latest)}%` }}
          className={cn(
            "absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full",
            BG[tone],
          )}
        />
      )}
    </span>
  );
}
