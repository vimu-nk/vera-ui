import type { CSSProperties, ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWidth } from "../lib/use-width";
import { appear, appears } from "./appear";
import { chipUnit, niceUnit } from "./chips";
import { drawnMotion } from "./drawing";

export type FieldDirection = "auto" | "columns" | "rows";

/** One name and its place in line. */
export interface FieldSlot {
  id: string;
  label: string;
  /** Under the name, in smaller words. */
  note?: ReactNode;
  /** At the far end of its row. Only in rows. */
  end?: ReactNode;
}

/** A round scale that holds every value, with round steps along it. */
export function roundScale(values: readonly number[], count = 5, unit?: number, zero = true) {
  const low = Math.min(...values, ...(zero ? [0] : []));
  const high = Math.max(...values, ...(zero ? [0] : []));
  const span = high - low || Math.abs(high) || 1;
  const step = niceUnit(span / count);
  const edge = unit ?? step;
  const from = Math.floor(low / edge + 1e-9) * edge;
  const to = Math.max(from + edge, Math.ceil(high / edge - 1e-9) * edge);
  const ticks: number[] = [];
  for (let i = Math.ceil(from / step - 1e-9); i * step <= to + step * 1e-6; i += 1)
    ticks.push(Number((i * step).toPrecision(12)));
  return { domain: [from, to] as const, ticks };
}

/** A round amount for one chip on a field, small enough to count and big enough to see. */
export const fieldChip = (values: readonly number[]) =>
  chipUnit(Math.max(0, ...values) - Math.min(0, ...values), 10);

export interface FieldPlace {
  rows: boolean;
  /** From nought to a hundred along the scale. */
  at: (value: number) => number;
  /** A place between two values, as the style of an absolute box. */
  span: (from: number, to: number) => CSSProperties;
  /** A point at one value. */
  point: (value: number) => CSSProperties;
}

export interface FieldLine {
  at: number;
  label?: string;
  tone?: "neutral" | "danger";
}

/** Names that would not fit under their column get a row each instead. */
export function useDirection(direction: FieldDirection, slots: readonly { label: string }[]) {
  const [box, measured] = useWidth<HTMLDivElement>();
  const width = measured || 640;
  const longest = Math.max(0, ...slots.map((slot) => slot.label.length));
  const tight =
    Math.min(longest, 22) * 3.6 > (width - 60) / Math.max(1, slots.length) - 8 ||
    (width - 60) / Math.max(1, slots.length) < 44;
  return { box, width, rows: direction === "rows" || (direction === "auto" && tight) };
}

/**
 * Names along one side and a scale along the other, in rows or in columns. Everything on it is
 * placed in percent, so it stretches with its box and moves on a spring when the numbers change.
 */
export function Field({
  slots,
  rows,
  domain,
  ticks,
  tick,
  caption,
  lines = [],
  height = 280,
  slotSize = 36,
  hideAxis = false,
  between,
  children,
}: {
  slots: readonly FieldSlot[];
  rows: boolean;
  domain: readonly [number, number];
  ticks: readonly number[];
  tick: (value: number) => string;
  caption?: string;
  lines?: readonly FieldLine[];
  /** Of the columns. Rows are as tall as they need. */
  height?: number;
  slotSize?: number;
  hideAxis?: boolean;
  /** Drawn over the whole plot, behind the marks: joins between columns. */
  between?: (place: FieldPlace) => ReactNode;
  children: (slot: FieldSlot, place: FieldPlace, index: number) => ReactNode;
}): ReactElement {
  const [frame, wide] = useWidth<HTMLDivElement>();
  const [plot, long] = useWidth<HTMLDivElement>();
  const size = domain[1] - domain[0] || 1;
  const at = (value: number) => ((value - domain[0]) / size) * 100;
  const place: FieldPlace = {
    rows,
    at,
    span: (from, to) => {
      const low = at(Math.min(from, to));
      const long = Math.abs(at(to) - at(from));
      return rows
        ? { left: `${low}%`, width: `${long}%`, ...drawnMotion }
        : { bottom: `${low}%`, height: `${long}%`, ...drawnMotion };
    },
    point: (value) => ({ [rows ? "left" : "bottom"]: `${at(value)}%`, ...drawnMotion }),
  };
  const guides = (
    <>
      {ticks.map((value) => (
        <span
          key={value}
          style={place.point(value)}
          className={cn(
            "absolute transition-[left,bottom] reduced-motion:transition-none",
            rows ? "inset-y-0 w-px" : "inset-x-0 h-px",
            value === 0 ? "bg-plot-axis" : hideAxis ? "hidden" : "bg-plot-grid",
          )}
        />
      ))}
      {between?.(place)}
    </>
  );
  const compare = lines.map((line) => (
    <span
      key={`${line.label} ${line.at}`}
      style={place.point(line.at)}
      className={cn(
        "pointer-events-none absolute border-dashed transition-[left,bottom] reduced-motion:transition-none",
        rows ? "inset-y-0 border-s-[1.5px]" : "inset-x-0 border-t-[1.5px]",
        line.tone === "danger" ? "border-drawing-bad" : "border-plot-reference",
      )}
    >
      {line.label && (
        <span
          className={cn(
            "absolute type-label-01 whitespace-nowrap text-plot-reference-text",
            "[-webkit-text-stroke:4px_var(--vera-plot-surface)] [paint-order:stroke_fill]",
            rows ? "-top-5 -translate-x-1/2" : "start-1 -top-5",
          )}
        >
          {line.label}
        </span>
      )}
    </span>
  ));
  const said = caption && (
    <span aria-hidden="true" className="type-helper-01 text-plot-tick">
      {caption}
    </span>
  );
  const named = lines.some((line) => line.label);

  if (rows) {
    const ends = slots.some((slot) => slot.end !== undefined);
    // On a phone, long names stand over their row, where they can be read in full.
    const over = wide > 0 && wide < 460 && slots.some((slot) => slot.label.length > 18);
    const deep = over ? 2 : 1;
    const column = over ? 1 : 2;
    const bottom = slots.length * deep + 1;
    // Numbers under the scale that would run into each other leave some out.
    const every = Math.max(1, Math.ceil((ticks.length * 40) / (long || 640)));
    return (
      <div className="flex min-w-0 flex-col gap-1">
        {said}
        <div
          ref={frame}
          className={cn("grid min-w-0 gap-x-3", named && "pt-5")}
          style={{
            gridTemplateColumns: `${over ? "" : "fit-content(40%) "}minmax(0,1fr)${ends ? " auto" : ""}`,
            gridTemplateRows: `repeat(${slots.length}, ${over ? "auto " : ""}minmax(${slotSize}px, auto))`,
          }}
        >
          <div
            ref={plot}
            aria-hidden="true"
            className="relative"
            style={{ gridColumn: column, gridRow: `1 / ${bottom}` }}
          >
            {guides}
          </div>
          {slots.map((slot, i) => (
            <div key={slot.id} className="contents">
              <span
                style={{ gridColumn: over ? "1 / -1" : 1, gridRow: i * deep + 1 }}
                className={cn(
                  "flex min-w-0 flex-col justify-center",
                  over && "z-1 bg-(--vera-plot-surface) pt-1.5",
                )}
              >
                <span
                  {...hint(slot.label, { whenCut: true })}
                  className={cn("type-label-01 text-plot-series-text", !over && "truncate")}
                >
                  {slot.label}
                </span>
                {slot.note && (
                  <span className="truncate type-helper-01 text-plot-note">{slot.note}</span>
                )}
              </span>
              <div className="relative" style={{ gridColumn: column, gridRow: (i + 1) * deep }}>
                {children(slot, place, i)}
              </div>
              {ends && (
                <span
                  style={{ gridColumn: column + 1, gridRow: (i + 1) * deep }}
                  className="self-center text-end type-label-01 whitespace-nowrap text-plot-series-text tabular-nums"
                >
                  {slot.end}
                </span>
              )}
            </div>
          ))}
          <div
            aria-hidden="true"
            className="pointer-events-none relative"
            style={{ gridColumn: column, gridRow: `1 / ${bottom}` }}
          >
            {compare}
          </div>
          {!hideAxis && (
            <div
              aria-hidden="true"
              className="relative h-6"
              style={{ gridColumn: column, gridRow: bottom }}
            >
              {ticks.map((value, i) => {
                if (i % every !== 0) return null;
                const spot = at(value);
                return (
                  <span
                    key={value}
                    style={place.point(value)}
                    className={cn(
                      "absolute top-1.5 font-condensed type-label-condensed-01 whitespace-nowrap text-plot-tick tabular-nums",
                      spot > 94 ? "-translate-x-full" : spot > 4 && "-translate-x-1/2",
                    )}
                  >
                    {tick(value)}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-1">
      {said}
      <div className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-x-2", named ? "pt-5" : "pt-4")}>
        {/* The widest number sets the width; the rest are placed on their lines. */}
        <div
          aria-hidden="true"
          className="relative font-condensed type-label-condensed-01 text-plot-tick tabular-nums"
        >
          {!hideAxis && (
            <>
              <span className="invisible flex h-0 flex-col overflow-hidden">
                {ticks.map((value) => (
                  <span key={value} className="whitespace-nowrap">
                    {tick(value)}
                  </span>
                ))}
              </span>
              {ticks.map((value) => (
                <span
                  key={value}
                  style={place.point(value)}
                  className="absolute end-0 translate-y-1/2 whitespace-nowrap"
                >
                  {tick(value)}
                </span>
              ))}
            </>
          )}
        </div>
        <div className="relative" style={{ height }}>
          <div aria-hidden="true" className="absolute inset-0">
            {guides}
          </div>
          <div className="absolute inset-0 flex">
            {slots.map((slot, i) => (
              <div key={slot.id} className="relative min-w-0 flex-1">
                {children(slot, place, i)}
              </div>
            ))}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {compare}
          </div>
        </div>
        <div className="col-start-2 flex pt-1.5">
          {slots.map((slot) => (
            <span
              key={slot.id}
              className="flex min-w-0 flex-1 flex-col items-center px-0.5 text-center"
            >
              <span
                {...hint(slot.label, { whenCut: true })}
                className="line-clamp-2 max-w-full type-helper-01 break-words text-plot-tick"
              >
                {slot.label}
              </span>
              {slot.note && <span className="type-helper-01 text-plot-note">{slot.note}</span>}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The whole row or column answers to the pointer, not only the mark in it. */
export function Hit({ id, active }: { id: string; active: string | null }): ReactElement {
  return (
    <span
      data-mark={id}
      className={cn(
        "absolute inset-0 rounded-plot transition-colors duration-fast-02",
        active === id && "bg-plot-band",
      )}
    />
  );
}

/** Across the thin side of a mark: centered in its row or its column. */
export const acrossField = (rows: boolean, size: "sm" | "md" | "lg" = "md") =>
  rows
    ? cn("top-1/2 -translate-y-1/2", { sm: "h-2", md: "h-5", lg: "h-6" }[size])
    : cn(
        "left-1/2 -translate-x-1/2",
        { sm: "w-2", md: "w-[min(64%,40px)]", lg: "w-[min(76%,48px)]" }[size],
      );

/**
 * A bar made of chips that each stand for the same round amount, the last one only as long as
 * what is left. Under a chip's worth it is one plain chip.
 */
export function ChipBar({
  place,
  from,
  to,
  unit,
  color,
  size,
  solid = false,
  soft = false,
  turn = [0, 1],
}: {
  place: FieldPlace;
  from: number;
  to: number;
  unit: number;
  color: string;
  size?: "sm" | "md" | "lg";
  solid?: boolean;
  /** Drawn lighter with an outline: not final, or stepping back. */
  soft?: boolean;
  /** Which one it is, of how many: they show up one after another. */
  turn?: readonly [at: number, of: number];
}): ReactElement {
  const way = to < from ? -1 : 1;
  const long = Math.abs(to - from);
  const cuts: number[] = [0];
  if (!solid) for (let i = 1; i * unit < long - unit * 0.25; i += 1) cuts.push(i * unit);
  const { rows } = place;
  return (
    <>
      {cuts.map((cut, i) => {
        const end = cuts[i + 1] ?? long;
        const style = place.span(from + way * cut, from + way * end);
        return (
          <span
            key={cut}
            aria-hidden="true"
            style={{
              ...style,
              ...(solid
                ? appear(rows ? (way > 0 ? "left" : "right") : way > 0 ? "bottom" : "top", ...turn)
                : { animationDelay: `${Math.min(i, 20) * 22}ms` }),
            }}
            className={cn(
              "pointer-events-none absolute",
              solid ? appears : "animate-chip reduced-motion:animate-none",
              "transition-[left,bottom,width,height] reduced-motion:transition-none",
              acrossField(rows, size),
            )}
          >
            <span
              style={{
                backgroundColor: soft ? `color-mix(in oklab, ${color} 40%, transparent)` : color,
                borderColor: color,
              }}
              className={cn(
                "absolute rounded-drawing transition-[background-color] duration-fast-02",
                soft && "border border-dashed",
                // The gap sits on the side nearer the start, so the far end is exactly at its value.
                rows
                  ? way > 0
                    ? cn("inset-y-0 end-0", i > 0 ? "start-0.5" : "start-0")
                    : cn("inset-y-0 start-0", i > 0 ? "end-0.5" : "end-0")
                  : way > 0
                    ? cn("inset-x-0 top-0", i > 0 ? "bottom-0.5" : "bottom-0")
                    : cn("inset-x-0 bottom-0", i > 0 ? "top-0.5" : "top-0"),
              )}
            />
          </span>
        );
      })}
    </>
  );
}

/** A number at the end of a mark, on the side it points to. */
export function FieldValue({
  place,
  at,
  under = false,
  children,
}: {
  place: FieldPlace;
  at: number;
  /** Before the mark, for amounts below the middle. */
  under?: boolean;
  children: ReactNode;
}): ReactElement {
  return (
    <span
      style={place.point(at)}
      className={cn(
        "pointer-events-none absolute z-1 type-label-01 font-semibold whitespace-nowrap text-plot-series-text tabular-nums",
        "transition-[left,bottom] reduced-motion:transition-none",
        "[-webkit-text-stroke:4px_var(--vera-plot-surface)] [paint-order:stroke_fill]",
        place.rows
          ? cn("top-1/2 -translate-y-1/2", under ? "-translate-x-full pe-1.5" : "ps-1.5")
          : cn("left-1/2 -translate-x-1/2", under ? "translate-y-full pt-0.5" : "pb-0.5"),
      )}
    >
      {children}
    </span>
  );
}
