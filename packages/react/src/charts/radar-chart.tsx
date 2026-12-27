import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { inTurn } from "./appear";
import { radarChartWords } from "./chart.words";
import { type ChartColor, chartColor, colorAt } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { drawnModel } from "./model";
import { SHAPES, Shape, ShapeKey, shapeAt } from "./shapes";
import { writers } from "./words";

export interface RadarChartProps extends DrawnChartProps {
  /** The scores that go round, three to eight, in Title Case: "On Time". */
  measures: readonly string[];
  /** One to three things to compare. More than three cannot be read in one shape. */
  items: readonly { name: string; values: readonly (number | null)[]; color?: ChartColor }[];
  /** The best score there is. @default 5 */
  max?: number;
  /** How many rings. @default the maximum, up to 5 */
  rings?: number;
  /** The width and height of the drawing. @default 300 */
  size?: number;
  onSelect?: (measure: string) => void;
}

/** Several scores of one thing in a single shape: a supplier's review, a person's skills. */
export function RadarChart({
  label,
  measures,
  items: given,
  max = 5,
  rings = Math.min(5, Math.max(2, Math.round(max))),
  size = 300,
  format = {},
  onSelect,
  className,
}: RadarChartProps): ReactElement {
  const words = useWords("radarChart", radarChartWords);
  const items = given.slice(0, 3).map((item, i) => ({
    ...item,
    color: item.color ?? colorAt(i),
    shape: shapeAt(i),
  }));
  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers(format, s);
    const averages = items.map((item) => {
      const known = item.values.filter((value): value is number => value !== null);
      return { item, mean: known.reduce((sum, value) => sum + value, 0) / (known.length || 1) };
    });
    const lead = averages.reduce(
      (a, b) => (b.mean > a.mean ? b : a),
      averages[0] as (typeof averages)[number],
    );
    const own = lead?.item.values ?? [];
    const low = own.reduce<number>(
      (at, value, i) => ((value ?? Infinity) < (own[at] ?? Infinity) ? i : at),
      0,
    );
    const high = own.reduce<number>(
      (at, value, i) => ((value ?? -Infinity) > (own[at] ?? -Infinity) ? i : at),
      0,
    );
    return drawnModel(
      {
        label,
        xLabel: words.measure,
        series: items.map((item) => ({ key: item.name, name: item.name, color: item.color })),
        rows: measures.map((measure, m) => ({
          id: measure,
          label: measure,
          values: Object.fromEntries(items.map((item) => [item.name, item.values[m] ?? null])),
        })),
        format,
        takeaway: lead
          ? (items.length > 1 ? words.best : words.only)(
              lead.item.name,
              measures[high] ?? "",
              full(own[high] ?? 0),
              measures[low] ?? "",
              full(own[low] ?? 0),
            )
          : null,
      },
      s,
    );
  });
  const { full } = writers(format, settings);
  const wide = scope.height ? Math.min(scope.height, 520) : size;
  // In a box of 200, with the corners at 100 from the middle and room for the marks.
  const spot = (m: number, share: number) => {
    const turn = (m / measures.length) * Math.PI * 2 - Math.PI / 2;
    return [100 + Math.cos(turn) * 92 * share, 100 + Math.sin(turn) * 92 * share] as const;
  };
  const web = (share: number) =>
    measures
      .map((_, m) =>
        spot(m, share)
          .map((n) => n.toFixed(2))
          .join(","),
      )
      .join(" ");

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect}
      header={
        items.length > 1 && (
          <ShapeKey
            items={items.map((item) => ({
              key: item.name,
              name: item.name,
              color: item.color,
              shape: item.shape,
            }))}
          />
        )
      }
      marks={measures.map((measure, m) => ({
        id: measure,
        title: measure,
        rows: items.map((item) => {
          const value = item.values[m] ?? null;
          return {
            key: item.name,
            name: item.name,
            color: item.color,
            value: value === null ? null : words.outOf(full(value), full(max)),
          };
        }),
      }))}
    >
      {(active) => (
        <div aria-hidden="true" className="flex justify-center px-24 py-9">
          <div className="relative w-full" style={{ maxWidth: wide, aspectRatio: 1 }}>
            <svg
              viewBox="0 0 200 200"
              aria-hidden="true"
              className="absolute inset-0 size-full overflow-visible"
            >
              {Array.from({ length: rings }, (_, r) => (
                <polygon
                  // biome-ignore lint/suspicious/noArrayIndexKey: rings never change places
                  key={r}
                  points={web((r + 1) / rings)}
                  className={cn(
                    "fill-none",
                    r === rings - 1 ? "stroke-plot-axis" : "stroke-plot-grid",
                  )}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {measures.map((measure, m) => {
                const [x, y] = spot(m, 1);
                return (
                  <line
                    key={measure}
                    x1={100}
                    y1={100}
                    x2={x}
                    y2={y}
                    className={active === measure ? "stroke-plot-tick" : "stroke-plot-grid"}
                    strokeWidth={active === measure ? 2 : 1}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
              {items.map((item) => (
                <polygon
                  key={item.name}
                  points={measures
                    .map((_, m) =>
                      spot(m, (item.values[m] ?? 0) / max)
                        .map((n) => n.toFixed(2))
                        .join(","),
                    )
                    .join(" ")}
                  style={{ stroke: chartColor(item.color), fill: chartColor(item.color) }}
                  fillOpacity={items.length > 1 ? 0.08 : 0.2}
                  strokeWidth={2.5}
                  strokeLinejoin="round"
                  strokeDasharray={[undefined, "7 4", "2 4"][SHAPES.indexOf(item.shape)]}
                  vectorEffect="non-scaling-stroke"
                  className="origin-[100px_100px] animate-chart-bloom reduced-motion:animate-none"
                />
              ))}
            </svg>
            {items.map((item) =>
              item.values.map((value, m) => {
                if (value === null || !measures[m]) return null;
                const [x, y] = spot(m, value / max);
                return (
                  <span
                    key={`${item.name} ${measures[m]}`}
                    style={{
                      left: `${x / 2}%`,
                      top: `${y / 2}%`,
                      ...drawnMotion,
                      ...inTurn(1, 1),
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 animate-chip transition-[left,top] reduced-motion:animate-none reduced-motion:transition-none"
                  >
                    <Shape
                      shape={item.shape}
                      color={item.color}
                      size={active === measures[m] ? 15 : 11}
                    />
                  </span>
                );
              }),
            )}
            {measures.map((measure, m) => {
              const [x, y] = spot(m, 1.04);
              const side =
                x < 96
                  ? "-translate-x-full pe-1.5 text-end"
                  : x > 104
                    ? "ps-1.5"
                    : "-translate-x-1/2 text-center";
              const up = y < 40 ? "-translate-y-full" : y > 160 ? "" : "-translate-y-1/2";
              const only = items.length === 1 ? items[0]?.values[m] : undefined;
              return (
                <span
                  key={measure}
                  data-mark={measure}
                  style={{ left: `${x / 2}%`, top: `${y / 2}%` }}
                  className={cn(
                    "absolute w-max max-w-24 py-1 type-label-01 leading-tight text-plot-series-text",
                    // A slice of the drawing answers as well as the words.
                    side,
                    up,
                    active === measure && "font-semibold",
                  )}
                >
                  {measure}
                  {only !== undefined && only !== null && (
                    <span className="block font-semibold tabular-nums">{full(only)}</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </Drawing>
  );
}
