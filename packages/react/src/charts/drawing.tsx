import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { type FormatSettings, useFormat } from "../formatted-value/format-provider";
import type { FormatValueOptions } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { prefersReducedMotion, springEasing } from "../lib/motion";
import { useWords } from "../lib/use-words";
import { RollingNumber } from "../rolling-number/rolling-number";
import { chartWords } from "./chart.words";
import { ModelTable, SpokenTable } from "./chart-table";
import { ChartTooltip, type ChartTooltipRow } from "./chart-tooltip";
import { chartColor } from "./colors";
import { type ChartModel, describe } from "./model";
import type { Readout } from "./plot";
import { type ChartScope, useChartScope } from "./scope";

/** One thing on a drawing that people can point at: a cell, a tile, a stage. */
export interface DrawnMark {
  id: string;
  /** Where it is: "Tuesday at 10:00 AM". */
  title: string;
  rows: readonly DrawnRow[];
  footer?: ReactNode;
}

export interface DrawnRow extends ChartTooltipRow {
  /** The number itself, so that it can roll when the numbers are written above. */
  amount?: number | null;
  format?: FormatValueOptions;
}

/** Bars and names over a drawing ride the same spring as the charts drawn by the engine. */
export const DRAWN = springEasing(170, 26);
export const drawnMotion = {
  transitionDuration: `${DRAWN.ms}ms`,
  transitionTimingFunction: DRAWN.easing,
};
const HAND = springEasing(520, 44);
const EDGE = 8;

/** Keeps the same object while what it holds is the same, for data written in place. */
export function useSame<T>(value: T): T {
  const key = JSON.stringify(value);
  // biome-ignore lint/correctness/useExhaustiveDependencies: compared by what it holds
  return useMemo(() => value, [key]);
}

/** What every chart needs before it draws: its model, shared with the frame, and the formats. */
export function useDrawn(build: (settings: FormatSettings) => ChartModel) {
  const settings = useFormat();
  const model = useSame(build(settings));
  return { settings, model, scope: useChartScope(model) };
}

/** What the drawn charts have in common. */
export interface DrawnChartProps {
  /** What the chart shows, in Title Case. The Chart Frame's title, if any. */
  label?: string;
  /** How the numbers read: `{ type: "currency", currency: "USD" }`. */
  format?: FormatValueOptions;
  className?: string;
}

export interface DrawingProps {
  model: ChartModel;
  /** What it is called when neither its label nor the frame names it. @default "Chart" */
  name?: string;
  scope: ChartScope;
  marks: readonly DrawnMark[];
  /** `above` writes the numbers over the drawing, where they cover nothing. @default "floating" */
  readout?: Readout;
  /** The mark whose numbers rest above while nobody points. */
  rest?: string;
  /** Finds the mark for a place on the drawing, for marks too small to hit. */
  nearest?: (x: number, y: number, box: DOMRect) => string | null;
  onSelect?: (id: string) => void;
  /** Between the numbers and the drawing: a key. */
  header?: ReactNode;
  footer?: ReactNode;
  /** Draws the marks. Each one carries `data-mark={id}`. */
  children: (active: string | null) => ReactNode;
  className?: string;
}

/**
 * The shared body of the charts that Vera draws herself. One listener finds the mark under the
 * pointer, the arrow keys move to the next one in that direction, and a tooltip glides along.
 */
export function Drawing({
  model,
  scope,
  marks,
  readout = "floating",
  rest,
  nearest,
  onSelect,
  header,
  footer,
  children,
  className,
  name,
}: DrawingProps): ReactElement {
  const words = useWords("chart", chartWords);
  const settings = useFormat();
  const box = useRef<HTMLDivElement>(null);
  const textId = useId();
  const [active, setActive] = useState<string | null>(null);
  const [byKey, setByKey] = useState(false);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const mark = marks.find((each) => each.id === active);

  if (scope.view === "table") return <ModelTable model={model} maxHeight={scope.height ?? 360} />;

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const element = (event.target as Element).closest?.("[data-mark]");
    const id =
      nearest?.(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect()) ??
      element?.getAttribute("data-mark") ??
      null;
    if (id !== active) setActive(id);
    if (byKey) setByKey(false);
    if (id && readout === "floating") setSpot({ x: event.clientX, y: event.clientY });
  };
  const leave = () => {
    setActive(null);
    setSpot(null);
  };
  const press = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const go = (id: string | undefined) => {
      event.preventDefault();
      if (!id) return;
      setSpot(null);
      setByKey(true);
      setActive(id);
    };
    if (event.key === "Home") return go(marks[0]?.id);
    if (event.key === "End") return go(marks.at(-1)?.id);
    if (event.key === "Escape" && active) return leave();
    if ((event.key === "Enter" || event.key === " ") && active && onSelect) {
      event.preventDefault();
      return onSelect(active);
    }
    const way = (
      { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as const
    )[event.key as "ArrowLeft"];
    if (way) go(active ? next(event.currentTarget, active, way) : marks[0]?.id);
  };
  const text = describe(model, settings, scope.hidden);
  const label = model.label || scope.title || (name ?? words.chart);
  const shown = mark ?? marks.find((each) => each.id === rest);

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {readout === "above" && shown && <Above mark={shown} />}
      {header}
      {/* biome-ignore lint/a11y/useSemanticElements: a drawing with its own arrow keys */}
      <div
        ref={box}
        role="group"
        aria-label={label}
        aria-describedby={text && !scope.framed ? textId : undefined}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys need a place to start
        tabIndex={0}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={(event) => event.pointerType !== "touch" && leave()}
        onKeyDown={press}
        onFocus={(event) => {
          if (
            event.target === event.currentTarget &&
            event.currentTarget.matches(":focus-visible")
          ) {
            setByKey(true);
            setActive((now) => now ?? marks[0]?.id ?? null);
          }
        }}
        onBlur={leave}
        onClick={(event) => {
          const element = (event.target as Element).closest?.("[data-mark]");
          const id = element?.getAttribute("data-mark") ?? (nearest ? active : null);
          if (id) onSelect?.(id);
        }}
        className={cn(
          "relative min-w-0 rounded-plot outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
          onSelect && "[&_[data-mark]]:cursor-pointer",
        )}
      >
        {children(active)}
      </div>
      {footer}
      {readout === "floating" && mark && (
        <Floating home={box} mark={mark} at={spot} onScroll={leave} />
      )}
      <p aria-live="polite" className="sr-only">
        {byKey && mark
          ? [
              mark.title,
              ...mark.rows.map((row) => `${row.name}: ${row.value ?? words.noData}`),
            ].join(", ")
          : ""}
      </p>
      {!scope.framed && (
        <>
          {text && (
            <p id={textId} className="sr-only">
              {text}
            </p>
          )}
          <SpokenTable model={model} />
        </>
      )}
    </div>
  );
}

const center = (at: DOMRect) => [at.left + at.width / 2, at.top + at.height / 2] as const;

/** The closest mark in a direction: along the way counts once, off to the side counts more. */
function next(box: Element, from: string, [dx, dy]: readonly [number, number]) {
  const all = [...box.querySelectorAll("[data-mark]")];
  const here = all.find((each) => each.getAttribute("data-mark") === from);
  if (!here) return undefined;
  const [x, y] = center(here.getBoundingClientRect());
  let best: { id: string; far: number } | undefined;
  for (const each of all) {
    const id = each.getAttribute("data-mark");
    const place = each.getBoundingClientRect();
    if (!id || id === from || place.width + place.height === 0) continue;
    const [cx, cy] = center(place);
    const along = (cx - x) * dx + (cy - y) * dy;
    if (along < 1) continue;
    const side = Math.abs((cx - x) * dy) + Math.abs((cy - y) * dx);
    const far = along + side * 2.5;
    if (!best || far < best.far) best = { id, far };
  }
  return best?.id;
}

/** The numbers at the pointer, over the drawing, each digit rolling to the next. */
function Above({ mark }: { mark: DrawnMark }): ReactElement {
  const words = useWords("chart", chartWords);
  const one = mark.rows.length === 1;
  return (
    <div aria-hidden="true" className="flex min-h-7 flex-wrap items-baseline gap-x-3 gap-y-0.5">
      {mark.rows.map((row) => (
        <span
          key={row.key}
          className={cn(
            "flex items-baseline gap-1.5 text-plot-series-text",
            one ? "type-heading-03" : "type-label-01",
          )}
        >
          {!one && row.color && (
            <span
              style={{ backgroundColor: chartColor(row.color) }}
              className="size-2.5 rounded-[2px]"
            />
          )}
          {!one && row.name}
          <span className="font-semibold">
            {row.amount === undefined || row.amount === null ? (
              (row.value ?? words.noData)
            ) : (
              <RollingNumber {...row.format} value={row.amount} />
            )}
          </span>
        </span>
      ))}
      <span className="type-label-01 text-plot-note">
        {mark.title}
        {mark.footer && <> · {mark.footer}</>}
      </span>
    </div>
  );
}

/** The tooltip beside a mark. It lives on the page itself, so no box can cut it off. */
function Floating({
  home,
  mark,
  at,
  onScroll,
}: {
  home: { current: HTMLElement | null };
  mark: DrawnMark;
  at: { x: number; y: number } | null;
  onScroll: () => void;
}): ReactElement | null {
  const tip = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const away = useRef(onScroll);
  away.current = onScroll;
  useEffect(() => {
    const close = () => away.current();
    addEventListener("scroll", close, { capture: true, passive: true });
    return () => removeEventListener("scroll", close, { capture: true });
  }, []);
  // After every render, because the mark, the pointer and the words can each move it.
  useEffect(() => {
    const el = tip.current;
    const target = home.current?.querySelector(`[data-mark="${CSS.escape(mark.id)}"]`);
    if (!el || !target) return;
    const place = target.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = el;
    const { clientWidth, clientHeight } = document.documentElement;
    // A small mark holds the tooltip over its middle; along a big one it follows the pointer.
    const x = at && place.width > 120 ? at.x : place.left + place.width / 2;
    const y = at && place.height > 72 ? at.y - 6 : place.top;
    const foot = at && place.height > 72 ? at.y + 18 : place.bottom + 8;
    const left = Math.max(EDGE, Math.min(clientWidth - width - EDGE, x - width / 2));
    const over = y - height - 8;
    const top = over >= EDGE ? over : Math.min(foot, clientHeight - height - EDGE);
    el.style.transition =
      seen.current && !prefersReducedMotion(target)
        ? `translate ${HAND.ms}ms ${HAND.easing}`
        : "none";
    el.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
    el.style.visibility = "visible";
    if (!seen.current)
      el.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: "ease-out" });
    seen.current = true;
  });
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={tip}
      aria-hidden="true"
      data-chart-tip=""
      style={{ visibility: "hidden" }}
      className="pointer-events-none fixed top-0 left-0 z-(--vera-z-tooltip)"
    >
      <ChartTooltip title={mark.title} rows={mark.rows} footer={mark.footer} />
    </div>,
    document.body,
  );
}
