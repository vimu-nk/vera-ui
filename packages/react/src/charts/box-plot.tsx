import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { writeCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { appear, appears } from "./appear";
import { readValues } from "./axis";
import { boxPlotWords, chartWords } from "./chart.words";
import { type ChartColor, chartColor } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import {
  acrossField,
  Field,
  type FieldDirection,
  type FieldLine,
  Hit,
  roundScale,
  useDirection,
} from "./field";
import { drawnModel } from "./model";
import { quantile, writers } from "./words";

export interface BoxPlotGroup {
  /** In Title Case: "Grade 5". */
  label: string;
  /** Every value. Vera works out the box from them. */
  values: readonly number[];
  color?: ChartColor;
}

export interface BoxPlotProps extends DrawnChartProps {
  /** One box for each group. */
  groups: readonly BoxPlotGroup[];
  /** @default "auto" */
  direction?: FieldDirection;
  /** Lines to compare with, such as a legal minimum. */
  lines?: readonly FieldLine[];
  /** Of the columns. @default 280 */
  height?: number;
  onSelect?: (label: string) => void;
}

/** The five numbers of a box, and the values that lie far outside it. */
export function boxOf(values: readonly number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const low = quantile(sorted, 0.25);
  const middle = quantile(sorted, 0.5);
  const high = quantile(sorted, 0.75);
  const reach = (high - low) * 1.5;
  const inside = sorted.filter((value) => value >= low - reach && value <= high + reach);
  return {
    low,
    middle,
    high,
    from: inside[0] ?? low,
    to: inside.at(-1) ?? high,
    odd: sorted.filter((value) => value < low - reach || value > high + reach),
    count: sorted.length,
  };
}

/**
 * The usual range of a group in a box, the middle as a strong line, and the odd ones out as dots:
 * salaries by grade, delivery times by depot. Half of all values lie inside the box.
 */
export function BoxPlot({
  label,
  groups,
  format = {},
  direction = "auto",
  lines,
  height = 280,
  onSelect,
  className,
}: BoxPlotProps): ReactElement {
  const words = useWords("boxPlot", boxPlotWords);
  const shared = useWords("chart", chartWords);
  const boxes = groups.map((group) => ({ ...group, ...boxOf(group.values) }));
  const { model, scope, settings } = useDrawn((s) => {
    const { short } = writers(format, s);
    const known = boxes.filter((each) => each.count > 0);
    const top = known.reduce<(typeof boxes)[number] | undefined>(
      (a, b) => (!a || b.middle > a.middle ? b : a),
      undefined,
    );
    const wide = known.reduce<(typeof boxes)[number] | undefined>(
      (a, b) => (!a || b.high - b.low > a.high - a.low ? b : a),
      undefined,
    );
    return drawnModel(
      {
        label,
        xLabel: words.group,
        series: [
          { key: "from", name: words.lowest },
          { key: "low", name: words.quarterBelow },
          { key: "middle", name: words.middle },
          { key: "high", name: words.quarterAbove },
          { key: "to", name: words.highest },
          { key: "odd", name: words.oddOnes, write: String },
        ],
        rows: boxes.map((each) => ({
          id: each.label,
          label: each.label,
          values: {
            from: each.count ? each.from : null,
            low: each.count ? each.low : null,
            middle: each.count ? each.middle : null,
            high: each.count ? each.high : null,
            to: each.count ? each.to : null,
            odd: each.odd.length,
          },
        })),
        format,
        takeaway:
          top && wide
            ? `${words.highestMiddle(top.label, short(top.middle))} ${
                wide === top ? words.alsoVaries : words.variesMost(wide.label)
              }`
            : null,
      },
      s,
    );
  });
  const { full } = writers(format, settings);
  const all = [...boxes.flatMap((each) => each.values), ...(lines ?? []).map((line) => line.at)];
  const { tick, caption } = readValues(all, format, settings);
  const { domain, ticks } = roundScale(all, 5, undefined, false);
  const slots = boxes.map((each) => ({
    id: each.label,
    label: each.label,
    note: words.values(each.count, writeCount(each.count, settings.locale)),
  }));
  const { box, rows } = useDirection(direction, slots);

  return (
    <div ref={box} className={cn("min-w-0", className)}>
      <Drawing
        model={model}
        scope={scope}
        onSelect={onSelect}
        marks={boxes.map((each) => ({
          id: each.label,
          title: each.label,
          rows:
            each.count === 0
              ? [{ key: "none", name: shared.value, value: null }]
              : [
                  { key: "to", name: words.highest, value: full(each.to) },
                  { key: "high", name: words.quarterAbove, value: full(each.high) },
                  { key: "middle", name: words.middle, value: full(each.middle) },
                  { key: "low", name: words.quarterBelow, value: full(each.low) },
                  { key: "from", name: words.lowest, value: full(each.from) },
                ],
          footer:
            each.odd.length > 0
              ? words.oddValues(
                  each.odd.length,
                  writeCount(each.odd.length, settings.locale),
                  `${each.odd.slice(0, 4).map(full).join(", ")}${each.odd.length > 4 ? "…" : ""}`,
                )
              : undefined,
        }))}
      >
        {(active) => (
          <Field
            slots={slots}
            rows={rows}
            slotSize={48}
            domain={domain}
            ticks={ticks}
            tick={tick}
            lines={lines}
            height={scope.height ?? height}
            caption={caption}
          >
            {(slot, place, i) => {
              const each = boxes[i] as (typeof boxes)[number];
              const paint = chartColor(each.color ?? 1);
              if (each.count === 0) return <Hit id={slot.id} active={active} />;
              const opens = appear(rows ? "row" : "column", i, boxes.length);
              const thin = rows
                ? "top-1/2 h-px -translate-y-1/2"
                : "left-1/2 w-px -translate-x-1/2";
              const cap = rows
                ? "top-1/2 h-3 w-px -translate-y-1/2"
                : "left-1/2 h-px w-3 -translate-x-1/2";
              const moves =
                "pointer-events-none absolute transition-[left,bottom,width,height] reduced-motion:transition-none";
              return (
                <div aria-hidden="true" className="contents">
                  <Hit id={slot.id} active={active} />
                  <span
                    style={{ ...place.span(each.from, each.to), ...opens }}
                    className={cn(moves, appears, thin, "bg-drawing-whisker")}
                  />
                  {[each.from, each.to].map((end, n) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: always the two ends
                      key={n}
                      style={place.point(end)}
                      className={cn(moves, cap, "bg-drawing-whisker")}
                    />
                  ))}
                  <span
                    style={{
                      ...place.span(each.low, each.high),
                      backgroundColor: `color-mix(in oklab, ${paint} 32%, var(--vera-plot-surface))`,
                      borderColor: paint,
                      ...opens,
                    }}
                    className={cn(
                      moves,
                      appears,
                      acrossField(rows, "lg"),
                      "rounded-drawing border-[1.5px]",
                    )}
                  />
                  <span
                    style={{ ...place.point(each.middle), backgroundColor: paint }}
                    className={cn(
                      moves,
                      acrossField(rows, "lg"),
                      rows ? "w-1 -translate-x-1/2" : "h-1 translate-y-1/2",
                    )}
                  />
                  {each.odd.map((value, n) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: equal values are common
                      key={n}
                      style={{ ...place.point(value), ...drawnMotion, borderColor: paint }}
                      className={cn(
                        moves,
                        "size-2 rounded-full border-[1.5px] bg-(--vera-plot-surface)",
                        rows
                          ? "top-1/2 -translate-x-1/2 -translate-y-1/2"
                          : "left-1/2 -translate-x-1/2 translate-y-1/2",
                      )}
                    />
                  ))}
                </div>
              );
            }}
          </Field>
        )}
      </Drawing>
    </div>
  );
}
