import type { ReactElement } from "react";
import type { FormatValueOptions } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { readValues } from "./axis";
import { scatterChartWords } from "./chart.words";
import { upTo } from "./chips";
import { type ChartColor, colorAt } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { roundScale } from "./field";
import { drawnModel } from "./model";
import { Shape, ShapeKey, shapeAt } from "./shapes";
import { writers } from "./words";

/** One of the two measures, or the size of a bubble. */
export interface ScatterMeasure<Row> {
  /** The field with the number. */
  key: keyof Row & string;
  /** In Title Case: "Study Hours". */
  name: string;
  format?: FormatValueOptions;
  /** Starts its scale at zero. @default false */
  fromZero?: boolean;
  /**
   * Where its scale ends, such as 100 for scores. A higher value in the data still fits. For `x`
   * and `y`. @default a round number above the highest value
   */
  max?: number;
}

export interface ScatterChartProps<Row> extends Omit<DrawnChartProps, "format"> {
  /** One row for each mark. */
  data: readonly Row[];
  /** The measure along the bottom. */
  x: ScatterMeasure<Row>;
  /** The measure up the side. */
  y: ScatterMeasure<Row>;
  /** A third measure, drawn as the size of the mark. */
  size?: ScatterMeasure<Row>;
  /** The field that names a point: "Neil Parker". */
  name: keyof Row & string;
  /** The field that puts points in groups. Up to four, each with a color and a shape. */
  group?: keyof Row & string;
  /** Colors for the groups, by their name. */
  colors?: Readonly<Record<string, ChartColor>>;
  /** The straight line that fits best through all points. @default false */
  fit?: boolean;
  /** Splits the plot in four, at these places, with a name for each corner. */
  quarters?: {
    x: number;
    y: number;
    /** Top left, top right, bottom left, bottom right. */
    names?: readonly [string, string, string, string];
  };
  /** @default 320 */
  height?: number;
  onSelect?: (row: Row) => void;
}

/** The best straight line through the points, and how closely they follow it (−1 to 1). */
export function fitLine(points: readonly { x: number; y: number }[]) {
  const n = points.length;
  if (n < 3) return null;
  const mx = points.reduce((sum, p) => sum + p.x, 0) / n;
  const my = points.reduce((sum, p) => sum + p.y, 0) / n;
  let xy = 0;
  let xx = 0;
  let yy = 0;
  for (const p of points) {
    xy += (p.x - mx) * (p.y - my);
    xx += (p.x - mx) ** 2;
    yy += (p.y - my) ** 2;
  }
  if (xx === 0 || yy === 0) return null;
  const slope = xy / xx;
  return { slope, start: my - slope * mx, link: xy / Math.sqrt(xx * yy) };
}

/** How two measures relate, one mark for each person, order or day. Size can carry a third. */
export function ScatterChart<Row>({
  label,
  data,
  x,
  y,
  size,
  name,
  group,
  colors,
  fit = false,
  quarters,
  height = 320,
  onSelect,
  className,
}: ScatterChartProps<Row>): ReactElement {
  const words = useWords("scatterChart", scatterChartWords);
  const groups = group ? [...new Set(data.map((row) => String(row[group])))] : [];
  const points = data.flatMap((row, i) => {
    const px = Number(row[x.key] ?? Number.NaN);
    const py = Number(row[y.key] ?? Number.NaN);
    if (!Number.isFinite(px) || !Number.isFinite(py)) return [];
    const own = group ? groups.indexOf(String(row[group])) : 0;
    return [
      {
        id: String(i),
        name: String(row[name]),
        x: px,
        y: py,
        size: size ? Math.max(0, Number(row[size.key] ?? 0)) : 0,
        group: own,
      },
    ];
  });
  const look = (i: number) => {
    const known = groups[i];
    return {
      color: (known !== undefined && colors?.[known]) || colorAt(i),
      shape: size ? ("circle" as const) : shapeAt(i),
    };
  };
  const line = fitLine(points);
  const { model, scope, settings } = useDrawn((s) => {
    const strength = Math.abs(line?.link ?? 0);
    const up = (line?.slope ?? 0) > 0;
    const said =
      !line || strength < 0.2
        ? words.noLink(x.name, y.name)
        : (up ? words.bothUp : words.oneDown)(
            strength > 0.7 ? words.strong : strength > 0.4 ? words.clear : words.weak,
            x.name,
            y.name,
          );
    return drawnModel(
      {
        label,
        series: [
          { key: "x", name: x.name, write: writers(x.format ?? {}, s).full },
          { key: "y", name: y.name, write: writers(y.format ?? {}, s).full },
          ...(size
            ? [{ key: "size", name: size.name, write: writers(size.format ?? {}, s).full }]
            : []),
        ],
        rows: points.map((point) => ({
          id: point.id,
          label: point.name,
          values: { x: point.x, y: point.y, size: size ? point.size : null },
        })),
        takeaway: points.length > 2 ? said : null,
      },
      s,
    );
  });
  const [box, measured] = useWidth<HTMLDivElement>();
  const width = (measured || 640) - 48;
  const tall = scope.height ?? height;
  // Big marks need room, or they cross the edges of the plot.
  const around = (values: number[], long: number, max = Number.NEGATIVE_INFINITY) => {
    const low = Math.min(...values);
    const high = Math.max(...values);
    const room = size ? ((high - low) * 24) / Math.max(120, long) : 0;
    return [
      low < 0 ? low - room : Math.max(0, low - room),
      high <= max ? Math.min(max, high + room) : high + room,
    ];
  };
  const scaleOf = (measure: ScatterMeasure<Row>, values: number[], count: number) => {
    const domain = upTo(measure.max, measure.fromZero ? [0, ...values] : values, count);
    if (!domain) return roundScale(values, count, undefined, measure.fromZero ?? false);
    const { ticks } = roundScale(domain, count, undefined, false);
    return { domain, ticks: ticks.filter((tick) => tick >= domain[0] && tick <= domain[1]) };
  };
  const sx = scaleOf(
    x,
    [
      ...around(
        points.map((p) => p.x),
        width,
        x.max,
      ),
      ...(quarters ? [quarters.x] : []),
    ],
    Math.max(2, Math.min(8, Math.floor(width / 80))),
  );
  const sy = scaleOf(
    y,
    [
      ...around(
        points.map((p) => p.y),
        tall,
        y.max,
      ),
      ...(quarters ? [quarters.y] : []),
    ],
    5,
  );
  const px = (value: number) => ((value - sx.domain[0]) / (sx.domain[1] - sx.domain[0])) * 100;
  const py = (value: number) => ((value - sy.domain[0]) / (sy.domain[1] - sy.domain[0])) * 100;
  const tx = readValues(sx.ticks, x.format ?? {}, settings);
  const ty = readValues(sy.ticks, y.format ?? {}, settings);
  const most = Math.max(1, ...points.map((p) => p.size));
  // The area stands for the amount, so twice as much looks twice as big.
  const across = (p: (typeof points)[number]) =>
    size ? 8 + Math.sqrt(p.size / most) * 36 : points.length > 150 ? 9 : 13;
  const drawn = size ? [...points].sort((a, b) => b.size - a.size) : points;
  const named = (measure: ScatterMeasure<Row>, unit?: string) =>
    unit ? `${measure.name}, ${unit}` : measure.name;
  const wx = writers(x.format ?? {}, settings).full;
  const wy = writers(y.format ?? {}, settings).full;
  const ws = writers(size?.format ?? {}, settings).full;

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect && ((id) => onSelect(data[Number(id)] as Row))}
      header={
        groups.length > 1 && (
          <ShapeKey
            label={words.groups}
            items={groups.map((each, i) => ({ key: each, name: each, ...look(i) }))}
          />
        )
      }
      nearest={(cx, cy, frame) => {
        // The plot sits at the end of the frame, over the scale along the bottom.
        const left = cx - (frame.right - width);
        const bottom = frame.top + 24 + tall - cy;
        let best: { id: string; far: number } | undefined;
        for (const p of points) {
          const far = Math.hypot((px(p.x) / 100) * width - left, (py(p.y) / 100) * tall - bottom);
          const reach = Math.max(28, across(p) / 2);
          if (far < reach && (!best || far < best.far)) best = { id: p.id, far };
        }
        return best?.id ?? null;
      }}
      marks={points.map((p) => ({
        id: p.id,
        title: p.name,
        rows: [
          { key: "x", name: x.name, value: wx(p.x) },
          { key: "y", name: y.name, value: wy(p.y) },
          ...(size ? [{ key: "size", name: size.name, value: ws(p.size) }] : []),
        ],
        footer: groups[p.group],
      }))}
    >
      {(active) => (
        <div ref={box} className="font-condensed type-label-condensed-01 text-plot-tick">
          <div aria-hidden="true" className="h-6 font-sans type-helper-01">
            {named(y, ty.caption)}
          </div>
          <div className="relative ms-12" style={{ height: tall }}>
            <div aria-hidden="true">
              {sy.ticks.map((value) => (
                <span
                  key={value}
                  style={{ bottom: `${py(value)}%` }}
                  className="absolute inset-x-0 h-px bg-plot-grid"
                >
                  <span className="absolute -start-2 -translate-x-full -translate-y-1/2 whitespace-nowrap tabular-nums">
                    {ty.tick(value)}
                  </span>
                </span>
              ))}
              {sx.ticks.map((value) => (
                <span
                  key={value}
                  style={{ left: `${px(value)}%` }}
                  className="absolute inset-y-0 w-px bg-plot-grid"
                >
                  <span className="absolute top-full -translate-x-1/2 pt-1.5 whitespace-nowrap tabular-nums">
                    {tx.tick(value)}
                  </span>
                </span>
              ))}
              {quarters && (
                <>
                  <span
                    style={{ left: `${px(quarters.x)}%` }}
                    className="absolute inset-y-0 border-s-[1.5px] border-dashed border-plot-reference"
                  />
                  <span
                    style={{ bottom: `${py(quarters.y)}%` }}
                    className="absolute inset-x-0 border-t-[1.5px] border-dashed border-plot-reference"
                  />
                  {quarters.names?.map((each, i) => (
                    <span
                      key={each}
                      className={cn(
                        "absolute max-w-[46%] font-sans type-label-01 text-plot-note",
                        i < 2 ? "top-1.5" : "bottom-1.5",
                        i % 2 === 0 ? "start-2" : "end-2 text-end",
                      )}
                    >
                      {each}
                    </span>
                  ))}
                </>
              )}
              {fit && line && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute inset-0 size-full overflow-hidden"
                >
                  <line
                    x1={0}
                    x2={100}
                    y1={100 - py(line.start + line.slope * sx.domain[0])}
                    y2={100 - py(line.start + line.slope * sx.domain[1])}
                    className="stroke-plot-reference"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
            </div>
            {drawn.map((p) => {
              const own = look(p.group);
              const on = active === p.id;
              const wide = across(p);
              return (
                <span
                  key={p.id}
                  data-mark={p.id}
                  aria-hidden="true"
                  style={{ left: `${px(p.x)}%`, bottom: `${py(p.y)}%`, ...drawnMotion }}
                  className={cn(
                    "absolute -translate-x-1/2 translate-y-1/2 transition-[left,bottom,scale,opacity] reduced-motion:transition-none",
                    on && "z-1 scale-125",
                    active && !on && "opacity-55",
                  )}
                >
                  <Shape
                    shape={own.shape}
                    color={own.color}
                    size={wide}
                    className={cn(size && !on && "opacity-75", on && "drop-shadow-none")}
                  />
                </span>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="flex h-12 items-end justify-end font-sans type-helper-01"
          >
            {named(x, tx.caption)}
          </div>
        </div>
      )}
    </Drawing>
  );
}
