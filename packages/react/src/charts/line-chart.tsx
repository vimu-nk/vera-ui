import { areaY, dot, lineY, whenFocused } from "@tanstack/charts";
import { ruleY } from "@tanstack/charts/rule";
import type { ReactElement } from "react";
import {
  type CartesianProps,
  type ChartCurveName,
  curveFor,
  placeScale,
  pointsOf,
  useCartesian,
} from "./cartesian";
import { upTo } from "./chips";
import { chartColor } from "./colors";
import {
  cursorMark,
  drawnIn,
  Plot,
  type PlotDefinition,
  type PlotMark,
  type PlotPoint,
  plotTheme,
  referenceMarks,
  valueScale,
} from "./plot";

export interface LineChartProps<Row> extends CartesianProps<Row> {
  /** `smooth` for a calmer look, `step` for values that hold until they change. @default "straight" */
  curve?: ChartCurveName;
  /** Starts the scale at zero. Lines may start higher, to show small changes. @default false */
  fromZero?: boolean;
  /**
   * Where the scale ends, such as 100 for scores, so charts beside each other can be compared.
   * A higher value in the data still fits. @default a round number above the highest value
   */
  max?: number;
  /** Fields with the lowest and highest likely values, shaded behind the first series. */
  likely?: readonly [keyof Row & string, keyof Row & string];
  /** Writes the latest value at the end of each line, when there is room. @default true */
  endValues?: boolean;
}

/** For charts that are a line chart with something more. */
interface LinePlotProps<Row> extends LineChartProps<Row> {
  /** Marks over the lines. */
  over?: (points: readonly PlotPoint[]) => PlotMark[];
  /** The sentence over the chart. */
  sentence?: string;
}

/** A value over time, or up to four of them. The best chart for "which way is it going?". */
export function LineChart<Row>(props: LineChartProps<Row>): ReactElement {
  return <LinePlot {...props} />;
}

export function LinePlot<Row>({
  curve = "straight",
  fromZero = false,
  max,
  likely,
  endValues = true,
  height = 280,
  className,
  onSelect,
  tooltip,
  readout,
  over,
  sentence,
  ...props
}: LinePlotProps<Row>): ReactElement {
  const { model, scope, shown, lines, read, seriesKey, rowOf, events, zoom } = useCartesian(
    props,
    "trend",
    sentence,
  );
  const points = pointsOf(model, shown);
  const shape = curveFor(curve);
  const numbers = endValues && shown.length <= 4 ? ("ends" as const) : undefined;

  const build = (width: number): PlotDefinition => {
    const paint = (key: string) =>
      chartColor(model.series.find((each) => each.key === key)?.color ?? 1);
    const widest = Math.max(
      0,
      ...points.map((p) => (p.value === null ? 0 : read.tick(p.value).length)),
    );
    const room = widest * 7 + 22 + (props.unfinished ? 40 : 0);
    // The numbers may take a quarter of the width, never more.
    const ends = numbers !== undefined && room <= width * 0.25;
    const drawn = shown.flatMap((series) => {
      const own = points.filter((point) => point.series === series.key);
      const forecast = own.findIndex((point) => point.row.state === "forecast");
      const faded = scope.active !== null && scope.active !== series.key;
      const style = {
        x: "place" as const,
        y: "value" as const,
        z: "series" as const,
        key: "id" as const,
        stroke: paint(series.key),
        strokeOpacity: faded ? 0.25 : 1,
        strokeWidth: 2,
        curve: shape,
      };
      const known = own.map((point) => (point.row.state ? { ...point, value: null } : point));
      // A single known point has no line to draw, so it needs a dot.
      const lone = known.filter(
        (point, i) =>
          point.value !== null &&
          (known[i - 1]?.value ?? null) === null &&
          (known[i + 1]?.value ?? null) === null,
      );
      // Half a month beside whole ones would look like a crash, so it stands apart as a ring.
      const soFar = own.filter((point) => point.row.state === "so-far" && point.value !== null);
      return [
        lineY(known, { id: series.key, ...style, ...drawnIn }),
        ...(forecast < 0
          ? []
          : [
              lineY(own.slice(Math.max(0, forecast - 1)), {
                id: `${series.key} forecast`,
                ...style,
                ...drawnIn,
                strokeDasharray: "2 5",
              }),
            ]),
        ...(lone.length > 0
          ? [dot(lone, { id: `${series.key} lone`, ...dotStyle, r: 3, fill: paint(series.key) })]
          : []),
        ...(soFar.length > 0
          ? [dot(soFar, { id: `${series.key} so far`, ...dotStyle, ...ring(paint(series.key)) })]
          : []),
      ];
    });
    const range =
      likely && shown[0]
        ? model.rows.flatMap((at) => {
            const row = rowOf(at);
            const low = row[likely[0]];
            const high = row[likely[1]];
            if (low == null || high == null) return [];
            return [
              {
                id: `likely ${at.id}`,
                row: at,
                series: shown[0]?.key ?? "",
                place: model.axis.kind === "time" ? model.axis.at(at.x) : at.id,
                value: Number(high),
                low: Number(low),
                high: Number(high),
              } satisfies PlotPoint,
            ];
          })
        : [];
    return {
      marks: [
        ...(range.length > 0
          ? [
              areaY(range, {
                id: "likely",
                x: "place",
                y1: "low",
                y2: "high",
                fill: paint(shown[0]?.key ?? ""),
                fillOpacity: 0.14,
                curve: shape,
                ...drawnIn,
              }),
            ]
          : []),
        ...referenceMarks(lines, "y"),
        // Reaching zero is a matter of having something there.
        ...(fromZero ? [ruleY([0], { id: "zero", strokeOpacity: 0 })] : []),
        cursorMark("x", false),
        ...drawn,
        ...(over?.(points) ?? []),
        ...shown.map((series) =>
          whenFocused(
            dot(
              points.filter((point) => point.series === series.key && point.value !== null),
              { id: `${series.key} focus`, ...dotStyle, r: 4.5, fill: paint(series.key) },
            ),
            { match: "x" },
          ),
        ),
      ],
      scales: {
        x: placeScale(model, width),
        y: valueScale({
          tick: read.tick,
          domain: upTo(max, [
            ...points.flatMap((point) => point.value ?? []),
            ...range.flatMap((point) => [point.low, point.high]),
            ...lines.flatMap((line) => [line.at ?? [], line.from ?? [], line.to ?? []].flat()),
            ...(fromZero ? [0] : []),
          ]),
        }),
      },
      theme: { ...plotTheme, palette: model.series.map((each) => chartColor(each.color)) },
      margin: {
        top: read.caption ? 26 : 12,
        right: ends ? room : 12,
      },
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
      deps={[
        model,
        scope.hidden,
        scope.active,
        seriesKey,
        curve,
        fromZero,
        max,
        numbers,
        likely?.join(),
      ]}
      references={lines}
      values="y"
      numbers={numbers}
      mark="line"
      caption={read.caption}
      onSelect={onSelect && ((row, series) => onSelect(rowOf(row), series))}
      readout={readout}
      events={events}
      zoom={zoom}
      renderTooltip={tooltip && ((row, series) => tooltip(rowOf(row), series))}
      className={className}
    />
  );
}

/** An open ring, for a value that is not final. */
export const ring = (stroke: string) => ({
  r: 4,
  fill: "var(--vera-plot-surface)",
  stroke,
  strokeWidth: 2,
});

export const dotStyle = {
  x: "place" as const,
  y: "value" as const,
  z: "series" as const,
  key: "id" as const,
  stroke: "var(--vera-plot-surface)",
  strokeWidth: 2,
};
