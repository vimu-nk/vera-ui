import { scaleLinear } from "@tanstack/charts/scales/linear";
import { scalePoint } from "@tanstack/charts/scales/point";
import { type ReactNode, useMemo, useState } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { readValues } from "./axis";
import { type ChartRange, useChartLinks } from "./links";
import {
  buildModel,
  type ChartDataProps,
  type ChartModel,
  type ModelRow,
  type ModelSeries,
} from "./model";
import {
  type PlotPoint,
  type Readout,
  type ReferenceLine,
  referenceValues,
  TICK_LABELS,
} from "./plot";
import type { ChartEvent, ZoomState } from "./plot-extras";
import { useChartScope } from "./scope";

export interface CartesianProps<Row> extends ChartDataProps<Row> {
  /** Lines and ranges to compare with: a target, a limit, the average, the normal range. */
  references?: readonly ReferenceLine[];
  /** @default 280 */
  height?: number;
  /** Called with the row and the series when someone picks a point: open its detail. */
  onSelect?: (row: Row, series: string) => void;
  /** Your own tooltip, usually a `ChartTooltip` with other rows in it. */
  tooltip?: (row: Row, series: string) => ReactNode;
  /**
   * Where the numbers appear when people point at the chart: `floating` in a tooltip beside the
   * pointer, or `above` for the tooltip and a line of numbers over the chart. Charts by name, and
   * charts with a `tooltip` of their own, always use `floating`.
   * @default "above"
   */
  readout?: Readout;
  /** What happened along the way, as lettered pins with a list underneath. */
  events?: readonly ChartEvent[];
  /**
   * Lets people look closer at a period: drag across the chart, or use the strip under it. For
   * charts over time.
   */
  zoom?: boolean;
  className?: string;
}

const NO_REFERENCES: readonly ReferenceLine[] = [];

/** Reads the data once and shares it with the frame, the key, the table and the drawing. */
export function useCartesian<Row>(
  props: CartesianProps<Row>,
  kind: "trend" | "ranking",
  takeaway?: string,
) {
  const settings = useFormat();
  const { data, x, series, format, unfinished, forecastFrom, label, xLabel } = props;
  const references = props.references ?? NO_REFERENCES;
  // Apps often write `series` and `format` in place, which makes new ones on every render.
  const seriesKey = JSON.stringify(series);
  const formatKey = JSON.stringify(format);
  const referenceKey = JSON.stringify(references);
  // biome-ignore lint/correctness/useExhaustiveDependencies: compared by what they hold
  const whole = useMemo(
    () => ({
      ...buildModel(
        { data, x, series, format, unfinished, forecastFrom, label, xLabel },
        kind,
        settings,
      ),
      ...(takeaway === undefined ? {} : { takeaway }),
    }),
    [
      data,
      x,
      seriesKey,
      formatKey,
      unfinished,
      String(forecastFrom),
      label,
      xLabel,
      settings,
      kind,
      takeaway,
    ],
  );
  const links = useChartLinks();
  const [ownRange, setOwnRange] = useState<ChartRange | null>(null);
  const time = whole.axis.kind === "time";
  const range = time ? (links ? links.range : ownRange) : null;
  const from = range?.[0];
  const to = range?.[1];
  const model = useMemo(() => {
    if (from === undefined || to === undefined) return whole;
    const rows = whole.rows.filter((row) => {
      const at = whole.axis.at(row.x);
      return at >= from && at <= to;
    });
    // A period from another chart may hold nothing here.
    return rows.length > 1 ? { ...whole, rows } : whole;
  }, [whole, from, to]);
  const setRange = links ? links.setRange : setOwnRange;
  const zoom = useMemo<ZoomState | undefined>(
    () => (props.zoom && time ? { model: whole, range, setRange } : undefined),
    [props.zoom, time, whole, range, setRange],
  );
  const scope = useChartScope(model);
  const shown = useMemo(
    () => model.series.filter((each) => !scope.hidden.has(each.key)),
    [model, scope.hidden],
  );
  const values = useMemo(
    () =>
      model.rows.flatMap((row) =>
        shown.flatMap((each) => {
          const value = row.values[each.key];
          return value === null || value === undefined ? [] : [value];
        }),
      ),
    [model, shown],
  );
  // biome-ignore lint/correctness/useExhaustiveDependencies: compared by what they hold
  const lines = useMemo(() => referenceValues(references, values), [referenceKey, values]);
  const read = useMemo(
    () =>
      readValues([...values, ...lines.flatMap((l) => l.at ?? l.to ?? [])], model.format, settings),
    [values, lines, model, settings],
  );
  return {
    settings,
    model,
    zoom,
    events: time ? props.events : undefined,
    /** The app's own row behind a row of the chart. */
    rowOf: (row: ModelRow) => data[whole.rows.findIndex((each) => each.id === row.id)] as Row,
    scope,
    shown,
    values,
    lines,
    read,
    seriesKey: `${seriesKey}${referenceKey}`,
  };
}

/** Every value of every series shown, in the long form the engine reads. */
export function pointsOf(model: ChartModel, shown: readonly ModelSeries[]): PlotPoint[] {
  const time = model.axis.kind === "time";
  return shown.flatMap((series) =>
    model.rows.map((row) => ({
      id: `${series.key} ${row.id}`,
      row,
      series: series.key,
      place: time ? model.axis.at(row.x) : row.id,
      value: row.values[series.key] ?? null,
    })),
  );
}

/** Every second, third or fourth place, when not all their names fit: never uneven gaps. */
export function everyFew(
  ids: readonly string[],
  nameOf: (id: string) => string,
  width: number,
): readonly string[] {
  const sizes = ids.map((id) => nameOf(id).length * 6.4);
  const [first = 0, ...others] = sizes;
  const longest = Math.max(0, ...others);
  // The first often says more ("Jan 2026"), and only has to clear its one neighbor.
  const need = Math.max(longest, (first + longest) / 2) + 10;
  const step = Math.max(1, Math.ceil((need * ids.length) / Math.max(1, width - 48)));
  return step === 1 ? ids : ids.filter((_, i) => i % step === 0);
}

/** The scale along the bottom of a line or area chart. */
export function placeScale(model: ChartModel, width: number) {
  const { axis, rows } = model;
  const room = Math.max(2, Math.floor((width - 48) / (axis.grain === "time" ? 72 : 60)));
  if (axis.kind === "name") {
    const ids = rows.map((row) => row.id);
    const values = everyFew(ids, (id) => id, width);
    return {
      // Ready-made: given a function, the engine takes the order from the marks, first drawn first.
      scale: scalePoint<string>().domain(ids).padding(0.1),
      axis: {
        line: { stroke: "var(--vera-plot-axis)", strokeOpacity: 1 },
        ticks: { size: 0, padding: 8, values },
        tickLabels: TICK_LABELS,
      },
    };
  }
  const places = rows.map((row) => axis.at(row.x));
  const from = Math.min(...places);
  const to = Math.max(...places);
  // A handful of points each get their own label; more than that get round dates.
  const values = places.length <= room ? places : axis.ticks(from, to, room);
  return {
    scale: scaleLinear().domain(from === to ? [from - 1, to + 1] : [from, to]),
    axis: {
      line: { stroke: "var(--vera-plot-axis)", strokeOpacity: 1 },
      ticks: {
        size: 0,
        padding: 8,
        values,
        format: (at: number) => axis.short(at, at === values[0]),
      },
      tickLabels: TICK_LABELS,
    },
  };
}

type Point = readonly [number, number];
const path = (points: readonly Point[]) => points.map((p) => `${p[0]},${p[1]}`).join("L");

function steps(points: readonly Point[]): Point[] {
  return points.flatMap((p, i) => {
    const next = points[i + 1];
    return next ? [p, [next[0], p[1]] as const] : [p];
  });
}

/** A smooth line that never rises above or dips below the real values (Fritsch and Carlson). */
function smooth(points: readonly Point[]): string {
  const n = points.length;
  if (n < 3) return path(points);
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i += 1) {
    const [x0, y0] = points[i] as Point;
    const [x1, y1] = points[i + 1] as Point;
    slope.push(x1 === x0 ? 0 : (y1 - y0) / (x1 - x0));
  }
  const tangent = points.map((_, i) => {
    const before = slope[i - 1];
    const after = slope[i];
    if (before === undefined) return after as number;
    if (after === undefined) return before;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  let d = `${(points[0] as Point)[0]},${(points[0] as Point)[1]}`;
  for (let i = 0; i < n - 1; i += 1) {
    const [x0, y0] = points[i] as Point;
    const [x1, y1] = points[i + 1] as Point;
    const third = (x1 - x0) / 3;
    d += `C${x0 + third},${y0 + third * (tangent[i] as number)} ${x1 - third},${y1 - third * (tangent[i + 1] as number)} ${x1},${y1}`;
  }
  return d;
}

export type ChartCurveName = "straight" | "smooth" | "step";

const draw = (points: readonly Point[], curve: ChartCurveName) =>
  curve === "smooth" ? smooth(points) : path(curve === "step" ? steps(points) : points);

const curves = {
  smooth: curveOf("smooth"),
  step: curveOf("step"),
};

function curveOf(name: ChartCurveName) {
  return {
    line: (points: readonly Point[]) => `M${draw(points, name)}`,
    area: (top: readonly Point[], bottom: readonly Point[]) => {
      // The way back runs right to left, so a step has to turn at the other corner.
      const back =
        name === "step" ? path(steps(bottom).reverse()) : draw([...bottom].reverse(), name);
      return `M${draw(top, name)}L${back}Z`;
    },
  };
}

/** Straight is the engine's own, so it needs none. */
export function curveFor(name: ChartCurveName) {
  return name === "straight" ? undefined : curves[name];
}
