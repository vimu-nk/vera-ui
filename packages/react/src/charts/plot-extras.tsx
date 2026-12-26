import {
  ArrowsOutLineHorizontal,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
} from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useRef,
} from "react";
import { Button } from "../button/button";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { holdPointer } from "../lib/hold-pointer";
import { useWords } from "../lib/use-words";
import type { ChartX } from "./axis";
import { chartWords, chartZoomWords } from "./chart.words";
import { chartColor } from "./colors";
import type { ChartRange } from "./links";
import type { ChartModel, ModelRow } from "./model";

/** Something that happened, and may explain what the numbers did. */
export interface ChartEvent {
  /** When: a day, a month or a moment, like the chart's own. */
  at: ChartX;
  /** In Title Case: "New Pay Scale". */
  label: string;
  /** A sentence with more, shown in the list under the chart. */
  description?: ReactNode;
  /** `danger` for things that went wrong. @default "neutral" */
  tone?: "neutral" | "danger";
}

/** What the zoom under a chart needs to know. */
export interface ZoomState {
  /** Every row, also the ones that are out of sight. */
  model: ChartModel;
  range: ChartRange | null;
  setRange: (range: ChartRange | null) => void;
}

export const letterOf = (index: number) => String.fromCharCode(65 + (index % 26));

/** Where a moment lies between the rows that are drawn, in pixels. */
export function spotOf(model: ChartModel, rows: Readonly<Record<string, number>>, ms: number) {
  const known = model.rows.flatMap((row) => {
    const spot = rows[row.id];
    return spot === undefined ? [] : [{ ms: model.axis.at(row.x), spot }];
  });
  const first = known[0];
  const last = known.at(-1);
  if (!first || !last || ms < first.ms || ms > last.ms) return null;
  const after = known.findIndex((each) => each.ms >= ms);
  const to = known[after] as (typeof known)[number];
  const from = known[after - 1] ?? to;
  const share = to.ms === from.ms ? 0 : (ms - from.ms) / (to.ms - from.ms);
  return from.spot + (to.spot - from.spot) * share;
}

/** Lettered pins along the top of a chart, on a line down to the date. */
export function EventPins({
  events,
  model,
  placed,
  active,
}: {
  events: readonly ChartEvent[];
  model: ChartModel;
  placed: { top: number; height: number; rows: Record<string, number> };
  active: number | null;
}): ReactElement {
  return (
    <>
      {events.map((event, i) => {
        const spot = spotOf(model, placed.rows, model.axis.at(event.at));
        if (spot === null) return null;
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: they follow the app's own list
            key={i}
            style={{ left: spot, top: placed.top - 8, height: placed.height + 8 }}
            className={cn(
              "absolute w-px -translate-x-1/2 transition-opacity duration-fast-02",
              event.tone === "danger" ? "bg-drawing-bad" : "bg-drawing-pin-background",
              active !== null && active !== i && "opacity-35",
            )}
          >
            <Pin event={event} index={i} className="absolute -top-2 left-1/2 -translate-x-1/2" />
          </span>
        );
      })}
    </>
  );
}

function Pin({
  event,
  index,
  className,
}: {
  event: ChartEvent;
  index: number;
  className?: string;
}): ReactElement {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-4 items-center justify-center rounded-[3px] font-condensed text-[11px] leading-none font-semibold",
        event.tone === "danger"
          ? "bg-drawing-bad text-drawing-pin-text"
          : "bg-drawing-pin-background text-drawing-pin-text",
        className,
      )}
    >
      {letterOf(index)}
    </span>
  );
}

/** What each letter stands for, always in sight under the chart. */
export function EventList({
  events,
  model,
  active,
  onActiveChange,
}: {
  events: readonly ChartEvent[];
  model: ChartModel;
  active: number | null;
  onActiveChange: (index: number | null) => void;
}): ReactElement {
  const words = useWords("chartZoom", chartZoomWords);
  return (
    <ol aria-label={words.events} className="flex flex-wrap gap-x-2 gap-y-1 type-label-01">
      {events.map((event, i) => (
        <li
          // biome-ignore lint/suspicious/noArrayIndexKey: they follow the app's own list
          key={i}
          onPointerEnter={() => onActiveChange(i)}
          onPointerLeave={() => onActiveChange(null)}
          className={cn(
            "flex max-w-80 items-start gap-1.5 rounded-plot px-1.5 py-1 transition-colors duration-fast-02",
            active === i && "bg-plot-key-background-hover",
          )}
        >
          <Pin event={event} index={i} className="shrink-0" />
          <span className="min-w-0">
            <span className="font-medium text-plot-series-text">{event.label}</span>{" "}
            <span className="text-plot-note">{model.axis.spoken(event.at)}</span>
            {event.description && (
              <span className="block type-helper-01 text-plot-note">{event.description}</span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Rows from one end to the other, as places in the whole list. */
function endsOf({ model, range }: ZoomState): [number, number] {
  const last = model.rows.length - 1;
  if (!range) return [0, last];
  const from = model.rows.findIndex((row) => model.axis.at(row.x) >= range[0]);
  const to = model.rows.findLastIndex((row) => model.axis.at(row.x) <= range[1]);
  return [Math.max(0, from), to < 0 ? last : to];
}

/** The fewest places in sight, so there is always a line to see. */
const LEAST = 3;

/**
 * The whole period in small, under the chart. Drag its two ends, or the part between them, to
 * choose what the chart shows. The ends take arrow keys, and the buttons do it without dragging.
 */
export function RangeZoom({ zoom }: { zoom: ZoomState }): ReactElement {
  const words = useWords("chartZoom", chartZoomWords);
  const shared = useWords("chart", chartWords);
  const { model, range, setRange } = zoom;
  const settings = useFormat();
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ part: "from" | "to" | "both"; x: number; ends: [number, number] } | null>(
    null,
  );
  const { rows, axis } = model;
  const last = rows.length - 1;
  const [from, to] = endsOf(zoom);
  const ms = (i: number) => axis.at((rows[i] as ModelRow).x);
  const show = (a: number, b: number) => {
    const low = Math.max(0, Math.min(a, last - LEAST + 1));
    const high = Math.min(last, Math.max(b, low + LEAST - 1));
    setRange(low === 0 && high === last ? null : [ms(low), ms(high)]);
  };
  const totals = rows.map((row) =>
    model.series.reduce((sum, series) => sum + (row.values[series.key] ?? 0), 0),
  );
  const high = Math.max(1e-9, ...totals);
  const low = Math.min(0, ...totals);
  const x = (i: number) => (i / Math.max(1, last)) * 100;
  const y = (value: number) => 96 - ((value - low) / (high - low)) * 88;
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const now = drag.current;
    const width = strip.current?.clientWidth;
    if (!now || !width) return;
    const by = Math.round(((event.clientX - now.x) / width) * last);
    const [a, b] = now.ends;
    if (now.part === "from") show(Math.min(a + by, b - LEAST + 1), b);
    else if (now.part === "to") show(a, Math.max(b + by, a + LEAST - 1));
    else {
      const shift = Math.max(-a, Math.min(last - b, by));
      show(a + shift, b + shift);
    }
  };
  const grab = (part: "from" | "to" | "both") => (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    if (!strip.current || !holdPointer(strip.current, event.pointerId)) return;
    drag.current = { part, x: event.clientX, ends: [from, to] };
  };
  const press = (part: "from" | "to") => (event: KeyboardEvent) => {
    const far = Math.max(1, Math.round(last / 10));
    const by = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageUp: far,
      PageDown: -far,
    }[event.key];
    const end = { Home: -last, End: last }[event.key];
    const step = by ?? end;
    if (step === undefined) return;
    event.preventDefault();
    if (part === "from") show(Math.max(0, Math.min(from + step, to - LEAST + 1)), to);
    else show(from, Math.min(last, Math.max(to + step, from + LEAST - 1)));
  };
  const half = Math.max(1, Math.round((to - from) / 4));
  const line = totals.map((total, i) => `${x(i)},${y(total)}`).join("L");
  const paint = chartColor(model.series[0]?.color ?? 1);
  const title = shared.range(
    axis.long((rows[from] as ModelRow).x),
    axis.long((rows[to] as ModelRow).x),
  );
  const thumb = (part: "from" | "to", at: number) => (
    <span
      role="slider"
      tabIndex={0}
      aria-label={part === "from" ? words.start : words.end}
      aria-valuemin={part === "from" ? 0 : from + LEAST - 1}
      aria-valuemax={part === "from" ? to - LEAST + 1 : last}
      aria-valuenow={at}
      aria-valuetext={axis.long((rows[at] as ModelRow).x)}
      onPointerDown={grab(part)}
      onKeyDown={press(part)}
      style={{ left: `${x(at)}%` }}
      className={cn(
        "absolute inset-y-0 z-1 w-3 -translate-x-1/2 cursor-ew-resize touch-none rounded-[3px] border-2 border-plot-measure bg-(--vera-plot-surface) outline-none",
        "before:absolute before:-inset-x-2 before:-inset-y-1 after:absolute after:top-1/2 after:left-1/2 after:h-3 after:w-0.5 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-full after:bg-plot-measure",
        "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
      )}
    />
  );
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-1.5 border-0 p-0">
      <legend className="sr-only">{words.period}</legend>
      <div className="flex min-h-8 flex-wrap items-center gap-1">
        <span
          className="me-auto type-label-01 text-plot-note tabular-nums"
          lang={settings.locale}
          aria-live="polite"
        >
          {range ? title : words.all(title)}
        </span>
        {range && (
          <Button
            variant="ghost"
            size="sm"
            startIcon={<Icon icon={ArrowsOutLineHorizontal} />}
            onClick={() => setRange(null)}
          >
            {words.showAll}
          </Button>
        )}
        <Button
          {...hint(words.zoomOut)}
          aria-label={words.zoomOut}
          iconOnly
          variant="ghost"
          size="sm"
          disabled={!range}
          onClick={() => show(from - half * 2, to + half * 2)}
        >
          <Icon icon={MagnifyingGlassMinus} />
        </Button>
        <Button
          {...hint(words.zoomIn)}
          aria-label={words.zoomIn}
          iconOnly
          variant="ghost"
          size="sm"
          disabled={to - from < LEAST}
          onClick={() => show(from + half, to - half)}
        >
          <Icon icon={MagnifyingGlassPlus} />
        </Button>
      </div>
      <div className="px-1.5">
        <div
          ref={strip}
          onPointerMove={move}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          className="relative h-10 touch-pan-y rounded-plot bg-plot-range select-none"
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full"
          >
            <path d={`M${line}L100,${y(0)}L0,${y(0)}Z`} style={{ fill: paint }} fillOpacity={0.2} />
            <path
              d={`M${line}`}
              style={{ stroke: paint }}
              className="fill-none"
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* What is out of sight steps back. */}
          <span
            style={{ width: `${x(from)}%` }}
            className="absolute inset-y-0 start-0 bg-(--vera-plot-surface) opacity-65"
          />
          <span
            style={{ left: `${x(to)}%` }}
            className="absolute inset-y-0 end-0 bg-(--vera-plot-surface) opacity-65"
          />
          <span
            onPointerDown={grab("both")}
            style={{ left: `${x(from)}%`, width: `${x(to) - x(from)}%` }}
            className={cn(
              "absolute inset-y-0 border-y-2 border-plot-measure",
              range && "cursor-grab touch-none active:cursor-grabbing",
            )}
          />
          {thumb("from", from)}
          {thumb("to", to)}
        </div>
      </div>
    </fieldset>
  );
}
