import { barX, barY, group, stack } from "@tanstack/charts";
import { decorative } from "@tanstack/charts/mark/decorative";
import { scaleBand } from "@tanstack/charts/scales/band";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWidth } from "../lib/use-width";
import { type CartesianProps, everyFew, pointsOf, useCartesian } from "./cartesian";
import { type ChipPoint, chipsOf, chipUnit, stacked as stackedPoints, upTo } from "./chips";
import { chartColor } from "./colors";
import {
  cursorMark,
  Plot,
  type PlotDefinition,
  type PlotMark,
  type PlotPoint,
  plotTheme,
  referenceMarks,
  ruleAt,
  TICK_LABELS,
  valueScale,
} from "./plot";

export interface BarChartProps<Row> extends CartesianProps<Row> {
  /**
   * `columns` stand up, best for time. `rows` lie down, best for long names. `auto` uses rows when
   * the names don't fit under columns. @default "auto"
   */
  direction?: "auto" | "columns" | "rows";
  /** Several series side by side, on top of each other, or as shares of 100%. @default "grouped" */
  layout?: "grouped" | "stacked" | "percent";
  /** Writes each number at the end of its bar. In place of an axis.
   * @default true for one series with room and no reference lines */
  showValues?: boolean;
  /**
   * `chips` builds each bar from chips that stand for the same round amount, so people can count
   * as well as compare. `solid` is one plain bar.
   * @default "solid"
   */
  bars?: "solid" | "chips";
  /** What one chip stands for. @default a round amount that makes about ten in the tallest bar */
  chip?: number;
  /**
   * Where the scale ends, such as 100 for scores, so charts beside each other can be compared.
   * A higher value in the data still fits. Not for shares, which always end at 100%.
   * @default a round number above the highest value
   */
  max?: number;
  /** Keeps the color on these bars and turns the rest gray, to make a point. */
  highlight?: (row: Row) => boolean;
}

interface BarPlotProps<Row> extends BarChartProps<Row> {
  /** The series that `over` draws as lines, on the same scale as the bars. */
  asLines?: ReadonlySet<string>;
  /** The sentence over the chart. */
  sentence?: string;
  /** Marks over the bars. */
  over?: (points: readonly PlotPoint[], paint: (series: string) => string) => PlotMark[];
}

/** Compares amounts. Bars always start at zero, because their length is the number. */
export function BarChart<Row>(props: BarChartProps<Row>): ReactElement {
  return <BarPlot {...props} />;
}

const NO_LINES: ReadonlySet<string> = new Set();

export function BarPlot<Row>({
  direction = "auto",
  layout = "grouped",
  showValues,
  bars = "solid",
  chip,
  max,
  highlight,
  height: given,
  className,
  onSelect,
  tooltip,
  readout,
  asLines = NO_LINES,
  sentence,
  over,
  ...props
}: BarPlotProps<Row>): ReactElement {
  const {
    model,
    scope,
    shown: all,
    lines,
    read,
    seriesKey,
    rowOf,
    events,
    zoom,
  } = useCartesian(props, "ranking", sentence);
  const shown = all.filter((each) => !asLines.has(each.key));
  const lineSeries = all.filter((each) => asLines.has(each.key));
  const many = model.series.length - asLines.size > 1;
  const stacked = many && layout !== "grouped";
  const percent = stacked && layout === "percent";
  const named = (list: typeof all) =>
    pointsOf(model, list)
      .filter((point) => point.value !== null)
      .map((point) => ({ ...point, place: point.row.id }));
  const points = named(shown);
  const linePoints = named(lineSeries);
  const longest = Math.max(0, ...model.rows.map((row) => row.label.length));
  const time = model.axis.kind === "time";

  const [box, measured] = useWidth<HTMLDivElement>();
  const inner = (measured || 640) - 48;
  // Names that would not fit under their column get a row each instead.
  const tight = Math.min(longest, 14) * 6.4 > inner / Math.max(1, model.rows.length);
  const rows = direction === "rows" || (direction === "auto" && !time && tight);
  const slots = model.rows.length * (stacked ? 1 : shown.length || 1);
  const height =
    given ??
    (rows ? Math.max(120, model.rows.length * (stacked ? 36 : 16 + shown.length * 20) + 28) : 280);
  const lit = new Set(
    highlight ? model.rows.filter((row) => highlight(rowOf(row))).map((row) => row.id) : [],
  );

  const mixed = asLines.size > 0;
  const roomy = rows || inner / Math.max(1, slots) >= 34;
  const numbers =
    !stacked && !mixed && (showValues ?? (!many && roomy && (rows || lines.length === 0)))
      ? ("all" as const)
      : undefined;

  const chipped = bars === "chips";
  /** Lines cross these bars, so the bars are softer. */
  const behind = mixed && !chipped;
  const piles = stacked ? stackedPoints(points, percent) : points;
  const ends = piles.map((point) => point.high ?? point.value ?? 0);
  const goals = percent ? [] : lines.flatMap((line) => line.at ?? line.to ?? []);
  const lineHeights = linePoints.map((point) => point.value ?? 0);
  const highest = Math.max(0, ...ends, ...goals, ...lineHeights);
  const top = percent ? highest : Math.max(highest, max ?? 0);
  const bottom = Math.min(0, ...ends, ...lineHeights);
  // Under six pixels a chip reads as a stripe.
  const room = (rows ? inner * 0.7 : height - 60) / 8;
  const unit = percent ? 0.1 : (chip ?? chipUnit(top - bottom, Math.min(10, Math.max(4, room))));

  const build = (width: number): PlotDefinition => {
    const byId = new Map(model.rows.map((row) => [row.id, row]));
    const cut = Math.max(8, Math.floor((width * 0.38) / 6.4));
    const nameOf = (id: string) => {
      const row = byId.get(id);
      if (!row) return id;
      const text = time ? model.axis.short(row.x, row === model.rows[0]) : row.label;
      return text.length > cut ? `${text.slice(0, cut - 1).trimEnd()}…` : text;
    };
    const paintIn = (point: PlotPoint, soft: boolean) => {
      const series = model.series.find((each) => each.key === point.series);
      const faded = scope.active !== null && scope.active !== point.series;
      const full =
        highlight && !lit.has(point.row.id)
          ? "var(--vera-color-chart-muted)"
          : chartColor(series?.color ?? 1);
      const color = soft
        ? `color-mix(in oklab, ${full} var(--vera-plot-behind), var(--vera-plot-surface))`
        : full;
      const strength = (point.row.state ? 40 : 100) * (faded ? 0.3 : 1);
      return strength === 100 ? color : `color-mix(in oklab, ${color} ${strength}%, transparent)`;
    };
    const paint = (point: PlotPoint) => paintIn(point, behind);
    const outline = (point: PlotPoint) =>
      point.row.state
        ? chartColor(model.series.find((each) => each.key === point.series)?.color ?? 1)
        : stacked
          ? "var(--vera-plot-surface)"
          : "none";
    const shared = {
      z: "series" as const,
      key: "id" as const,
      fill: paint,
      stroke: outline,
      strokeWidth: 1,
      strokeDasharray: (point: PlotPoint) => (point.row.state ? "3 3" : "none"),
      radius: { end: behind ? 2 : 4 },
      maxThickness: stacked || !many ? 48 : 32,
      layout: stacked
        ? stack({ offset: percent ? "normalize" : "diverging" })
        : group({ padding: 0.08 }),
    };
    // Two pixels between chips, in the chart's own numbers.
    const span = Math.ceil(top / unit) * unit - Math.floor(bottom / unit) * unit;
    const gap = (2 * span) / Math.max(60, rows ? width * 0.75 : height - 48);
    const pile = {
      id: "chips",
      z: "series" as const,
      key: "id" as const,
      fill: paint,
      stroke: (point: PlotPoint) => (point.row.state ? outline(point) : "none"),
      strokeWidth: 1,
      radius: 2,
      maxThickness: shared.maxThickness,
      layout: stacked ? undefined : shared.layout,
      // They land one after another, like crates.
      motion: (context: { phase: string; datum?: ChipPoint }) =>
        context.phase === "enter" ? { delay: (context.datum?.index ?? 0) * 22 } : {},
    };
    const chips = chipped ? chipsOf(piles, unit, gap) : [];
    // Soft bars end in an edge of three pixels in their full color: that is the number.
    const edge = (3 * (top - bottom)) / Math.max(60, height - 48);
    const edges = behind
      ? piles.flatMap((point) => {
          const from = point.low ?? 0;
          const to = point.high ?? point.value ?? 0;
          // One that is not over has a dashed outline instead.
          if (point.row.state || from === to) return [];
          const foot = to > from ? Math.max(from, to - edge) : Math.min(from, to + edge);
          const [low, high] = foot < to ? [foot, to] : [to, foot];
          return [{ ...point, id: `${point.id} edge`, low, high }];
        })
      : [];
    const body = chipped ? { ...shared, fill: "transparent", stroke: "none" } : shared;
    const ids = model.rows.map((row) => row.id);
    const names = {
      // Ready-made: given a function, the engine takes the order from the marks, first drawn first.
      scale: scaleBand<string>()
        .domain(ids)
        .paddingInner(many && !stacked ? 0.28 : 0.32)
        .paddingOuter(0.16),
      axis: {
        line: false as const,
        ticks: {
          size: 0,
          padding: 8,
          format: nameOf,
          ...(rows ? {} : { values: everyFew(ids, nameOf, width) }),
        },
        tickLabels: rows ? { ...TICK_LABELS, thin: false } : TICK_LABELS,
      },
    };
    const amounts = valueScale({
      tick: percent ? (value) => `${Math.round(value * 100)}%` : read.tick,
      domain: percent
        ? [0, 1]
        : chipped
          ? [Math.floor(bottom / unit) * unit, Math.ceil(top / unit) * unit]
          : upTo(max, [bottom, highest]),
      count: percent ? 5 : undefined,
      // The numbers are on the bars, so an axis would only repeat them.
      hidden: numbers !== undefined,
      grid: numbers === undefined,
    });
    const widest = Math.max(0, ...points.map((p) => read.tick(p.value ?? 0).length));
    const zero = { stroke: "var(--vera-plot-axis)", strokeOpacity: 1, strokeWidth: 1 };
    const caption = (chipped || Boolean(read.caption)) && !percent;
    return {
      marks: [
        cursorMark(rows ? "y" : "x", true),
        rows
          ? barX(points, { id: "bars", x: "value", y: "place", ...body } as never)
          : barY(points, { id: "bars", x: "place", y: "value", ...body } as never),
        // Only drawn: the whole bar under them is what people point at.
        ...(chipped
          ? [
              decorative(
                (rows
                  ? barX(chips, { x1: "low", x2: "high", y: "place", ...pile } as never)
                  : barY(chips, { x: "place", y1: "low", y2: "high", ...pile } as never)) as never,
              ),
            ]
          : []),
        ...(behind
          ? [
              decorative(
                barY(edges, {
                  id: "ends",
                  x: "place",
                  y1: "low",
                  y2: "high",
                  z: "series",
                  key: "id",
                  fill: (point: PlotPoint) => paintIn(point, false),
                  radius: { end: 2 },
                  maxThickness: shared.maxThickness,
                  layout: stacked ? undefined : shared.layout,
                } as never) as never,
              ),
            ]
          : []),
        ruleAt(rows ? "x" : "y", [0], { id: "zero", ...zero }),
        ...(over?.(linePoints, (key) =>
          chartColor(model.series.find((each) => each.key === key)?.color ?? 1),
        ) ?? []),
        ...referenceMarks(lines, rows ? "x" : "y"),
      ],
      scales: rows ? { x: amounts, y: names } : { x: names, y: amounts },
      theme: { ...plotTheme, palette: model.series.map((each) => chartColor(each.color)) },
      margin: rows
        ? {
            top: (caption ? 22 : 4) + (lines.length > 0 ? 22 : 0),
            right: numbers ? widest * 7 + 12 : 16,
          }
        : { top: caption ? 30 : numbers ? 20 : 12, right: 4 },
      focus: rows ? "group-y" : "group-x",
      maxFocusDistance: Number.POSITIVE_INFINITY,
    } as unknown as PlotDefinition;
  };

  return (
    <div ref={box} className={cn("min-w-0", className)}>
      <Plot
        // Turning the chart round is a new drawing, not a change to morph through.
        key={rows ? "rows" : "columns"}
        model={model}
        scope={scope}
        height={height}
        build={build}
        deps={[
          model,
          scope.hidden,
          scope.active,
          seriesKey,
          layout,
          rows,
          numbers,
          chipped && unit,
          max,
          [...lit].join("\n"),
        ]}
        references={lines}
        values={rows ? "x" : "y"}
        numbers={numbers}
        mark="square"
        total={stacked}
        percent={percent}
        chip={chipped && !percent ? unit : undefined}
        caption={percent ? undefined : read.caption}
        onSelect={onSelect && ((row, series) => onSelect(rowOf(row), series))}
        readout={readout}
        events={events}
        zoom={zoom}
        renderTooltip={tooltip && ((row, series) => tooltip(rowOf(row), series))}
      />
    </div>
  );
}
