import { areaY, dot, lineY, whenFocused } from "@tanstack/charts";
import { type ReactElement, useMemo } from "react";
import {
  type CartesianProps,
  type ChartCurveName,
  curveFor,
  placeScale,
  pointsOf,
  useCartesian,
} from "./cartesian";
import { chartColor } from "./colors";
import { dotStyle, ring } from "./line-chart";
import {
  cursorMark,
  drawnIn,
  Plot,
  type PlotDefinition,
  type PlotPoint,
  plotTheme,
  referenceMarks,
  valueScale,
} from "./plot";

export interface AreaChartProps<Row> extends CartesianProps<Row> {
  /** `percent` shows each part's share of the whole, so the top is always 100%. @default "stacked" */
  layout?: "stacked" | "percent";
  /** How the points are joined. @default "straight" */
  curve?: ChartCurveName;
}

/**
 * How much there is over time, and what it is made of. The parts must add up to a whole; to
 * compare lines with each other, use a Line Chart.
 */
export function AreaChart<Row>({
  layout = "stacked",
  curve = "straight",
  height = 280,
  className,
  onSelect,
  tooltip,
  readout,
  ...props
}: AreaChartProps<Row>): ReactElement {
  const { model, scope, shown, lines, read, seriesKey, rowOf, events, zoom } = useCartesian(
    props,
    "trend",
  );
  const percent = layout === "percent" && model.series.length > 1;
  const shape = curveFor(curve);
  const many = shown.length > 1;

  const points = useMemo(() => {
    const base = new Map<string, number>();
    return pointsOf(model, shown).map((point): PlotPoint => {
      const whole = percent
        ? shown.reduce((sum, each) => sum + (point.row.values[each.key] ?? 0), 0) || 1
        : 1;
      const low = base.get(point.row.id) ?? 0;
      const high = low + (point.value ?? 0) / whole;
      base.set(point.row.id, high);
      return { ...point, low, high: point.value === null ? null : high };
    });
  }, [model, shown, percent]);

  const build = (width: number): PlotDefinition => {
    const marks = shown.flatMap((series) => {
      const own = points.filter((point) => point.series === series.key);
      const soft = own.findIndex((point) => point.row.state !== undefined);
      const paint = chartColor(series.color);
      const faded = scope.active !== null && scope.active !== series.key;
      // One area with half a month at its end looks like a crash, so that value is a ring.
      const apart = !many && own.some((point) => point.row.state === "so-far");
      const parts = [
        { id: series.key, rows: soft < 0 ? own : own.slice(0, Math.max(1, soft)), soft: false },
        ...(soft < 0 || apart
          ? []
          : [{ id: `${series.key} soft`, rows: own.slice(Math.max(0, soft - 1)), soft: true }]),
      ];
      const drawn = parts.flatMap((part) => [
        areaY(part.rows, {
          id: part.id,
          x: "place",
          y1: "low",
          y2: "high",
          z: "series",
          key: "id",
          // Several areas fill the whole chart, so dark makes them softer. One is already pale.
          fill: many
            ? `color-mix(in oklab, ${paint} var(--vera-plot-area), var(--vera-plot-surface))`
            : paint,
          // Solid parts are easier to tell apart than see-through ones that mix.
          fillOpacity: (many ? 0.9 : 0.18) * (part.soft ? 0.45 : 1) * (faded ? 0.3 : 1),
          curve: shape,
          ...drawnIn,
        }),
        lineY(part.rows, {
          id: `${part.id} edge`,
          x: "place",
          y: "high",
          z: "series",
          key: "id",
          stroke: many ? "var(--vera-plot-surface)" : paint,
          strokeWidth: many ? 1.5 : 2,
          strokeOpacity: faded ? 0.4 : 1,
          strokeDasharray: part.soft && !many ? "2 5" : undefined,
          curve: shape,
          ...drawnIn,
        }),
      ]);
      return apart
        ? [
            ...drawn,
            dot(
              own.filter((point) => point.row.state === "so-far" && point.value !== null),
              { id: `${series.key} so far`, ...dotStyle, y: "high", ...ring(paint) },
            ),
          ]
        : drawn;
    });
    return {
      marks: [
        ...marks,
        ...referenceMarks(lines, "y"),
        cursorMark("x", false),
        whenFocused(
          dot(
            points.filter((point) => point.value !== null),
            {
              id: "focus",
              ...dotStyle,
              y: "high",
              color: "series",
              r: 4.5,
            },
          ),
          { match: "x" },
        ),
      ],
      scales: {
        x: placeScale(model, width),
        y: valueScale({
          tick: percent ? (value) => `${Math.round(value * 100)}%` : read.tick,
          domain: percent ? [0, 1] : undefined,
          count: percent ? 5 : undefined,
        }),
      },
      theme: { ...plotTheme, palette: shown.map((each) => chartColor(each.color)) },
      margin: { top: read.caption && !percent ? 26 : 12, right: 12 },
      focus: "group-x",
      maxFocusDistance: Number.POSITIVE_INFINITY,
    } as unknown as PlotDefinition;
  };

  return (
    <Plot
      model={model}
      scope={scope}
      height={height}
      build={build}
      deps={[points, scope.active, seriesKey, curve]}
      references={lines}
      values="y"
      mark="square"
      total={many}
      percent={percent}
      caption={percent ? undefined : read.caption}
      onSelect={onSelect && ((row, series) => onSelect(rowOf(row), series))}
      readout={readout}
      events={events}
      zoom={zoom}
      renderTooltip={tooltip && ((row, series) => tooltip(rowOf(row), series))}
      className={className}
    />
  );
}
