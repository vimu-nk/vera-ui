import { dot, lineY, whenFocused } from "@tanstack/charts";
import type { ReactElement } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { useWords } from "../lib/use-words";
import { type ChartX, readAxis } from "./axis";
import { type BarChartProps, BarPlot } from "./bar-chart";
import { curveFor } from "./cartesian";
import { combinedChartWords } from "./chart.words";
import { colorAt } from "./colors";
import { dotStyle } from "./line-chart";
import type { ChartSeries } from "./model";
import { drawnIn } from "./plot";
import { writers } from "./words";

export interface CombinedChartProps<Row>
  extends Omit<BarChartProps<Row>, "series" | "direction" | "showValues" | "highlight" | "layout"> {
  /** Drawn as bars. */
  series: readonly ChartSeries<Row>[];
  /** Drawn as lines over the bars, in the same unit: the plan, last year, an average. */
  lines: readonly ChartSeries<Row>[];
  /** Several bars side by side, or on top of each other. @default "grouped" */
  layout?: "grouped" | "stacked";
  /** How the points of the lines are joined. @default "straight" */
  curve?: "straight" | "smooth";
}

/**
 * Bars and a line on one scale: what happened, and what it is measured against. Both must be in
 * the same unit. Two units are two charts, because a second scale suggests a link that may not
 * be there.
 */
export function CombinedChart<Row>({
  series,
  lines,
  layout = "grouped",
  curve = "straight",
  ...props
}: CombinedChartProps<Row>): ReactElement {
  const keys = new Set<string>(lines.map((each) => each.key));
  const all = [
    ...series.map((each, i) => ({
      ...each,
      color: each.color ?? colorAt(i),
      mark: "square" as const,
    })),
    ...lines.map((each, i) => ({
      ...each,
      color: each.color ?? colorAt(series.length + i),
      mark: "line" as const,
    })),
  ];
  return (
    <BarPlot
      {...props}
      sentence={useAgainst(props, series, lines)}
      series={all}
      direction="columns"
      layout={layout}
      showValues={false}
      asLines={keys}
      over={(points, paint) =>
        [...new Set(points.map((point) => point.series))].flatMap((key) => {
          const own = points.filter((point) => point.series === key);
          const line = { x: "place", y: "value", z: "series", key: "id" } as const;
          return [
            // A thin edge in the color of the page keeps the line clear of the bars it crosses.
            lineY(own, {
              ...line,
              id: `${key} edge`,
              stroke: "var(--vera-plot-surface)",
              strokeWidth: 5,
              curve: curveFor(curve),
              ...drawnIn,
            }),
            lineY(own, {
              ...line,
              id: key,
              stroke: paint(key),
              strokeWidth: 2.5,
              curve: curveFor(curve),
              ...drawnIn,
            }),
            whenFocused(dot(own, { id: `${key} focus`, ...dotStyle, r: 4.5, fill: paint(key) }), {
              match: "x",
            }),
          ];
        })
      }
    />
  );
}

/** "Sales is $4m above Plan in November, and above it in 8 of 11 months." Only for one bar. */
function useAgainst<Row>(
  {
    data,
    x,
    format = {},
    unfinished,
  }: Pick<BarChartProps<Row>, "data" | "x" | "format" | "unfinished">,
  series: readonly ChartSeries<Row>[],
  lines: readonly ChartSeries<Row>[],
): string | undefined {
  const settings = useFormat();
  const words = useWords("combinedChart", combinedChartWords);
  const [bar] = series;
  const [line] = lines;
  if (series.length !== 1 || !bar || !line) return undefined;
  const pairs = data.slice(0, unfinished ? -1 : undefined).flatMap((row) => {
    const own = row[bar.key];
    const other = row[line.key];
    return own == null || other == null
      ? []
      : [{ place: row[x] as ChartX, gap: Number(own) - Number(other) }];
  });
  const last = pairs.at(-1);
  if (!last) return undefined;
  const axis = readAxis(
    data.map((row) => row[x] as ChartX),
    settings,
  );
  const name = bar.name ?? bar.key;
  const than = line.name ?? line.key;
  const { short } = writers(format, settings);
  const above = last.gap >= 0;
  const same = pairs.filter((pair) => pair.gap >= 0 === above).length;
  const place = axis.spoken(last.place);
  if (last.gap === 0) return words.matches(name, than, place, same, pairs.length);
  const gap = short(Math.abs(last.gap));
  return (above ? words.above : words.below)(name, gap, than, place, same, pairs.length);
}
