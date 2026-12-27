import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { appear, appears, inTurn } from "./appear";
import { readValues } from "./axis";
import { chartWords, dotPlotWords } from "./chart.words";
import { type ChartColor, colorAt } from "./colors";
import { Drawing, type DrawnChartProps, useDrawn } from "./drawing";
import { Field, Hit, roundScale } from "./field";
import { drawnModel } from "./model";
import { Shape, ShapeKey, shapeAt } from "./shapes";
import { writers } from "./words";

export interface DotPlotProps extends DrawnChartProps {
  /** One row for each name, with a value for each of the `series`. */
  items: readonly { label: string; values: Readonly<Record<string, number | null>> }[];
  /** One to four. With two, the line between them is the gap. The first is drawn hollow. */
  series: readonly { key: string; name: string; color?: ChartColor }[];
  /** Writes the gap between the first and the second at the end of the row. @default true for two */
  showGap?: boolean;
  /** `gap` puts the widest first. @default "given" */
  sort?: "given" | "highest" | "gap";
  /** Dots may start above zero, because their place is the number, not their length. @default false */
  fromZero?: boolean;
  onSelect?: (label: string) => void;
}

/** A dot for each value, or two joined dots to show a gap: plan and actual, before and after. */
export function DotPlot({
  label,
  items: given,
  series,
  format = {},
  showGap = series.length === 2,
  sort = "given",
  fromZero = false,
  onSelect,
  className,
}: DotPlotProps): ReactElement {
  const words = useWords("dotPlot", dotPlotWords);
  const shared = useWords("chart", chartWords);
  const [one, two] = series;
  const value = (item: DotPlotProps["items"][number], key?: string) =>
    key === undefined ? null : (item.values[key] ?? null);
  const gapOf = (item: DotPlotProps["items"][number]) => {
    const a = value(item, one?.key);
    const b = value(item, two?.key);
    return a === null || b === null ? null : b - a;
  };
  const items = [...given];
  if (sort === "gap") items.sort((a, b) => Math.abs(gapOf(b) ?? 0) - Math.abs(gapOf(a) ?? 0));
  if (sort === "highest") {
    const last = series.at(-1)?.key;
    items.sort((a, b) => (value(b, last) ?? 0) - (value(a, last) ?? 0));
  }
  const looks = series.map((each, i) => ({
    ...each,
    color: each.color ?? colorAt(i),
    // Before and after differ in shape and in filling, not only in color.
    shape: series.length === 2 ? ("circle" as const) : shapeAt(i),
    hollow: series.length === 2 && i === 0,
  }));
  // From 71% to 83% is 12 points, not 12%.
  const apart = (gap: number, write: (value: number) => string) =>
    format?.type === "percent"
      ? shared.points(
          Math.round(Math.abs(gap) * 1000) / 10,
          String(Math.round(Math.abs(gap) * 1000) / 10),
        )
      : write(Math.abs(gap));
  const { model, scope, settings } = useDrawn((s) => {
    const { short } = writers(format, s);
    const widest = items.reduce<(typeof items)[number] | undefined>(
      (a, b) => (!a || Math.abs(gapOf(b) ?? 0) > Math.abs(gapOf(a) ?? 0) ? b : a),
      undefined,
    );
    const top = items.reduce<(typeof items)[number] | undefined>(
      (a, b) =>
        !a || (value(b, one?.key) ?? -Infinity) > (value(a, one?.key) ?? -Infinity) ? b : a,
      undefined,
    );
    const gap = widest && gapOf(widest);
    return drawnModel(
      {
        label,
        series: looks.map(({ key, name, color }) => ({ key, name, color })),
        rows: items.map((item) => ({
          id: item.label,
          label: item.label,
          values: { ...item.values },
        })),
        format,
        takeaway:
          two && widest && gap
            ? (gap > 0 ? words.widestAbove : words.widestBelow)(
                widest.label,
                two.name,
                apart(gap, short),
                one?.name ?? "",
              )
            : top && one && value(top, one.key) !== null
              ? shared.highest(top.label, short(value(top, one.key) as number))
              : null,
      },
      s,
    );
  });
  const { full, short } = writers(format, settings);
  const values = items.flatMap((item) =>
    series.flatMap((each) => {
      const at = value(item, each.key);
      return at === null ? [] : [at];
    }),
  );
  const { tick, caption } = readValues(values, format, settings);
  const { domain, ticks } = roundScale(values, 5, undefined, fromZero);
  const gapText = (item: (typeof items)[number]) => {
    const gap = gapOf(item);
    return gap === null ? "" : `${gap > 0 ? "+" : gap < 0 ? "−" : ""}${apart(gap, short)}`;
  };

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect}
      header={series.length > 1 && <ShapeKey items={looks} />}
      marks={items.map((item) => ({
        id: item.label,
        title: item.label,
        rows: looks.map((each) => {
          const at = value(item, each.key);
          return {
            key: each.key,
            name: each.name,
            color: each.color,
            value: at === null ? null : full(at),
          };
        }),
        footer: showGap && gapOf(item) !== null ? words.gap(gapText(item)) : undefined,
      }))}
    >
      {(active) => (
        <Field
          rows
          slots={items.map((item) => ({
            id: item.label,
            label: item.label,
            end: showGap ? <span className="font-semibold">{gapText(item)}</span> : undefined,
          }))}
          domain={domain}
          ticks={ticks}
          tick={tick}
          caption={caption}
        >
          {(slot, place, i) => {
            const item = items[i] as (typeof items)[number];
            const spots = looks.flatMap((each) => {
              const at = value(item, each.key);
              return at === null ? [] : [{ ...each, at }];
            });
            const ends = spots.map((spot) => spot.at);
            return (
              <>
                <Hit id={slot.id} active={active} />
                {spots.length > 1 && (
                  <span
                    aria-hidden="true"
                    style={{
                      ...place.span(Math.min(...ends), Math.max(...ends)),
                      ...appear("row", i, items.length),
                    }}
                    className={cn(
                      "pointer-events-none absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-drawing-join/60 transition-[left,width] reduced-motion:transition-none",
                      appears,
                    )}
                  />
                )}
                {spots.map((spot) => (
                  <span
                    key={spot.key}
                    aria-hidden="true"
                    style={{ ...place.point(spot.at), ...inTurn(i, items.length) }}
                    className={cn(
                      "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2",
                      "animate-chip transition-[left] reduced-motion:animate-none reduced-motion:transition-none",
                    )}
                  >
                    <Shape shape={spot.shape} color={spot.color} hollow={spot.hollow} size={15} />
                  </span>
                ))}
              </>
            );
          }}
        </Field>
      )}
    </Drawing>
  );
}
