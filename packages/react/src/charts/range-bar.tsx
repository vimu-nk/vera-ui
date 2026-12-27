import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { appear, appears } from "./appear";
import { type ChartX, readAxis, readValues } from "./axis";
import { chartWords, rangeBarWords } from "./chart.words";
import { type ChartColor, chartColor } from "./colors";
import { Drawing, type DrawnChartProps, useDrawn } from "./drawing";
import { acrossField, Field, Hit, roundScale } from "./field";
import { drawnModel } from "./model";
import { writers } from "./words";

export interface RangeBarItem {
  /** In Title Case: "Grade 5". */
  label: string;
  /** The lowest, or the earliest. Numbers, or days and moments. */
  from: number | string;
  /** The highest, or the latest. */
  to: number | string;
  /** One value inside or outside the range: what it is now. */
  mark?: number | string;
  /** Under the name, in smaller words. */
  note?: string;
  color?: ChartColor;
}

export interface RangeBarProps extends DrawnChartProps {
  items: readonly RangeBarItem[];
  /** @default "Lowest", or "Earliest" for dates */
  fromLabel?: string;
  /** @default "Highest", or "Latest" for dates */
  toLabel?: string;
  /** What the mark is: "Average Now". @default "Now" */
  markLabel?: string;
  onSelect?: (item: RangeBarItem) => void;
}

/** From the lowest to the highest, or the earliest to the latest: pay bands, arrival windows. */
export function RangeBar({
  label,
  items,
  format = {},
  fromLabel,
  toLabel,
  markLabel: givenMark,
  onSelect,
  className,
}: RangeBarProps): ReactElement {
  const words = useWords("rangeBar", rangeBarWords);
  const shared = useWords("chart", chartWords);
  const markLabel = givenMark ?? words.now;
  const dates = typeof items[0]?.from === "string";
  const names = [
    fromLabel ?? (dates ? words.earliest : words.lowest),
    toLabel ?? (dates ? words.latest : words.highest),
  ] as const;
  const all = items.flatMap((item): ChartX[] => [
    item.from,
    item.to,
    ...(item.mark === undefined ? [] : [item.mark]),
  ]);
  const { model, scope, settings } = useDrawn((s) => {
    const axis = readAxis(dates ? all : [], s);
    const read = (x: number | string) => (dates ? axis.at(x) : Number(x));
    const write = dates ? (ms: number) => axis.long(new Date(ms)) : undefined;
    const { short } = writers(format, s);
    const wide = items.reduce<RangeBarItem | undefined>(
      (a, b) => (!a || read(b.to) - read(b.from) > read(a.to) - read(a.from) ? b : a),
      undefined,
    );
    const out = items.filter(
      (item) =>
        item.mark !== undefined &&
        (read(item.mark) > read(item.to) || read(item.mark) < read(item.from)),
    );
    const from = wide && read(wide.from);
    const to = wide && read(wide.to);
    const says = (value: number) => (dates ? axis.spoken(new Date(value)) : short(value));
    return drawnModel(
      {
        label,
        series: [
          { key: "from", name: names[0], write },
          { key: "to", name: names[1], write },
          ...(items.some((item) => item.mark !== undefined)
            ? [{ key: "mark", name: markLabel, write }]
            : []),
        ],
        rows: items.map((item, i) => ({
          id: String(i),
          label: item.label,
          values: {
            from: read(item.from),
            to: read(item.to),
            mark: item.mark === undefined ? null : read(item.mark),
          },
        })),
        format,
        takeaway: wide
          ? [
              words.widest(wide.label, says(from as number), says(to as number)),
              out[0] &&
                (out.length === 1 ? words.oneOutside(out[0].label) : words.outside(out.length)),
            ]
              .filter(Boolean)
              .join(" ")
          : null,
      },
      s,
    );
  });
  const axis = readAxis(dates ? all : [], settings);
  const places = all.map((x) => (dates ? axis.at(x) : Number(x)));
  const { tick, caption } = readValues(places, format, settings);
  const { full } = writers(format, settings);
  const round = roundScale(places, 5, undefined, false);
  const low = Math.min(...places);
  const high = Math.max(...places);
  const edge = (high - low) * 0.04;
  const domain = dates ? ([low - edge, high + edge] as const) : round.domain;
  const ticks = dates ? axis.ticks(low, high, 5) : round.ticks;
  const say = (value: number) => (dates ? axis.long(new Date(value)) : full(value));
  const near = (value: number) => (dates ? axis.short(new Date(value)) : tick(value));
  const cells = model.rows.map((row) => ({
    from: row.values.from as number,
    to: row.values.to as number,
    mark: row.values.mark ?? null,
  }));

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect && ((id) => onSelect(items[Number(id)] as RangeBarItem))}
      marks={items.map((item, i) => {
        const cell = cells[i] as (typeof cells)[number];
        return {
          id: String(i),
          title: item.label,
          rows: [
            { key: "from", name: names[0], value: say(cell.from) },
            { key: "to", name: names[1], value: say(cell.to) },
            ...(cell.mark === null
              ? []
              : [{ key: "mark", name: markLabel, value: say(cell.mark) }]),
          ],
        };
      })}
    >
      {(active) => (
        <Field
          rows
          slots={items.map((item, i) => {
            const cell = cells[i] as (typeof cells)[number];
            return {
              id: String(i),
              label: item.label,
              note: item.note,
              end: (
                <span className="font-semibold">
                  {shared.range(near(cell.from), near(cell.to))}
                </span>
              ),
            };
          })}
          slotSize={44}
          domain={domain}
          ticks={ticks}
          tick={(value) => (dates ? axis.short(value) : tick(value))}
          caption={dates ? undefined : caption}
        >
          {(slot, place, i) => {
            const cell = cells[i] as (typeof cells)[number];
            const paint = chartColor(items[i]?.color ?? 1);
            const outside = cell.mark !== null && (cell.mark > cell.to || cell.mark < cell.from);
            return (
              <>
                <Hit id={slot.id} active={active} />
                <span
                  aria-hidden="true"
                  style={{
                    ...place.span(cell.from, cell.to),
                    backgroundColor: `color-mix(in oklab, ${paint} 26%, var(--vera-plot-surface))`,
                    borderColor: paint,
                    ...appear("row", i, items.length),
                  }}
                  className={cn(
                    "pointer-events-none absolute min-w-1 rounded-drawing border-x-4",
                    "transition-[left,width] reduced-motion:transition-none",
                    appears,
                    acrossField(true, "lg"),
                  )}
                />
                {cell.mark !== null && (
                  <span
                    aria-hidden="true"
                    style={place.point(cell.mark)}
                    className={cn(
                      "pointer-events-none absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] outline-2 outline-(--vera-plot-surface)",
                      "transition-[left] reduced-motion:transition-none",
                      outside ? "bg-drawing-bad" : "bg-drawing-middle",
                    )}
                  />
                )}
              </>
            );
          }}
        </Field>
      )}
    </Drawing>
  );
}
