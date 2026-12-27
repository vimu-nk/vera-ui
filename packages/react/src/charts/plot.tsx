import {
  type ChartPoint,
  type ChartScene,
  crosshair,
  type DomChartDefinition,
  defineChart,
} from "@tanstack/charts";
import { motion } from "@tanstack/charts/motion";
import { RendererChart } from "@tanstack/charts/react/tooltip";
import { ruleX, ruleY } from "@tanstack/charts/rule";
import { scaleLinear } from "@tanstack/charts/scales/linear";
import { tooltip } from "@tanstack/charts/tooltip";
import { portal } from "@tanstack/charts/tooltip/portal";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import type { FormatSettings } from "../formatted-value/format-provider";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { prefersReducedMotion, springEasing } from "../lib/motion";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { wordsFor } from "../lib/words";
import { RollingNumber } from "../rolling-number/rolling-number";
import { readValues } from "./axis";
import { chartWords } from "./chart.words";
import { ChartKey } from "./chart-key";
import { ModelTable, SpokenTable } from "./chart-table";
import { ChartTooltip } from "./chart-tooltip";
import { chartColor } from "./colors";
import { useChartLinks } from "./links";
import { type ChartModel, describe, describeChange, exactFormat, type ModelRow } from "./model";
import { type ChartEvent, EventList, EventPins, RangeZoom, type ZoomState } from "./plot-extras";
import type { ChartScope } from "./scope";

/** A line to compare with, such as a target, or a shaded range, such as the normal level. */
export type ReferenceLine = {
  /** Short, in Title Case: "Target", "Normal Range". Its number is added for you. */
  label: string;
  /** `danger` for a limit nobody should cross. @default "neutral" */
  tone?: "neutral" | "danger";
  /** Leaves the number out of the label. */
  hideValue?: boolean;
} & (
  | {
      /** `average` works it out from the values shown. */
      at: number | "average";
      from?: undefined;
      to?: undefined;
    }
  | { at?: undefined; from: number; to: number }
);

/** One value of one series, in the long form the engine reads. */
export interface PlotPoint {
  id: string;
  row: ModelRow;
  series: string;
  /** Its place along the chart: milliseconds for time, else its id. */
  place: number | string;
  value: number | null;
  /** Ends of its slice, when stacked. */
  low?: number;
  high?: number | null;
}

type PlotFocus = ChartPoint<PlotPoint, number | string, number>;

/** Vera's look for every chart: quiet lines, colors that follow the theme. */
export const plotTheme = {
  foreground: "var(--vera-plot-tick)",
  muted: "var(--vera-plot-tick)",
  grid: "var(--vera-plot-grid)",
  background: "transparent",
};

/** The engine's definitions are typed by their marks; Vera builds them from parts. */
export type PlotDefinition = DomChartDefinition<PlotPoint, number | string, number>;
// biome-ignore lint/suspicious/noExplicitAny: marks of different kinds share one list
export type PlotMark = any;

/**
 * How a chart moves. New numbers travel on one spring, and the words over the chart ride the same
 * one in CSS. The tooltip and the line under the pointer are quicker, and can be turned round
 * mid-way, so they follow the hand instead of jumping from point to point.
 */
const DATA_SPRING = { type: "spring", stiffness: 170, damping: 26, mass: 1 } as const;
const HAND_SPRING = { type: "spring", stiffness: 520, damping: 44, mass: 1 } as const;
const WORDS = springEasing(DATA_SPRING.stiffness, DATA_SPRING.damping);
const RENDERER = motion({ transition: DATA_SPRING, respectReducedMotion: true });

/** A line is uncovered from left to right by CSS when it shows up, so the engine leaves that to it. */
export const drawnIn = {
  motion: ({ phase }: { phase: string }) => (phase === "enter" ? false : undefined),
} as const;

/** Labels that stay level and drop out before they touch. */
export const TICK_LABELS = { fontSize: 12, opacity: 1, thin: { minGap: 10 } };

export function valueScale({
  tick,
  grid = true,
  count,

  hidden = false,
  domain,
}: {
  tick: (value: number) => string;
  grid?: boolean;
  count?: number;

  hidden?: boolean;
  domain?: readonly [number, number];
}) {
  return {
    scale: domain ? scaleLinear().domain([...domain]) : scaleLinear,
    // A fixed domain is already round.
    nice: !domain,
    grid: grid ? { stroke: "var(--vera-plot-grid)", strokeOpacity: 1, strokeWidth: 1 } : false,
    axis: hidden
      ? (false as const)
      : {
          line: false as const,
          ticks: { size: 0, padding: 8, format: tick, ...(count ? { count } : { spacing: 56 }) },
          tickLabels: { fontSize: 12, opacity: 1 },
        },
  };
}

/** The marks behind a chart's own: shaded ranges need its scales, so they are drawn as rects. */
export function referenceValues(
  references: readonly ReferenceLine[],
  values: readonly number[],
): { line: ReferenceLine; at?: number; from?: number; to?: number }[] {
  return references.map((line) => {
    if (line.from !== undefined) return { line, from: line.from, to: line.to };
    const at =
      line.at === "average"
        ? values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length)
        : line.at;
    return { line, at };
  });
}

const toneOf = (line: ReferenceLine) =>
  line.tone === "danger" ? "var(--vera-color-support-danger-icon)" : "var(--vera-plot-reference)";

/** Straight lines right across the chart, at values on the axis the numbers run along. */
export function ruleAt(
  across: "x" | "y",
  at: number[],
  options: {
    id: string;
    stroke?: string;
    strokeOpacity?: number;
    strokeWidth?: number;
    strokeDasharray?: string;
  },
): PlotMark {
  return across === "y" ? ruleY(at, options) : ruleX(at, options);
}

/** Reference lines as marks. `across` is the axis the values run along. */
export function referenceMarks(
  references: ReturnType<typeof referenceValues>,
  across: "x" | "y",
): PlotMark[] {
  return references.flatMap(({ line, at, from, to }, i): PlotMark[] => {
    const style = { stroke: toneOf(line), strokeOpacity: 1 };
    if (at !== undefined)
      return [
        ruleAt(across, [at], {
          id: `reference-${i}`,
          ...style,
          strokeWidth: 1.5,
          strokeDasharray: "5 4",
        }),
      ];
    // The shading itself is drawn from the overlay; these keep both edges inside the chart.
    return [
      ruleAt(across, [from as number, to as number], {
        id: `range-${i}`,
        ...style,
        strokeOpacity: 0.35,
      }),
    ];
  });
}

/** The line or band that follows the pointer. */
export function cursorMark(across: "x" | "y", band: boolean): PlotMark {
  const guide = band
    ? { band: { fill: "var(--vera-plot-band)", fillOpacity: 1, radius: 4, inset: -2 } }
    : { stroke: "var(--vera-plot-cursor)", strokeOpacity: 1 };
  const follow = { motion: { transition: HAND_SPRING } };
  return across === "x"
    ? crosshair({ x: guide, y: false, ...follow })
    : crosshair({ x: false, y: guide, ...follow });
}

/** Where the engine put things, for the labels Vera writes over them. */
interface Placed {
  left: number;
  top: number;
  width: number;
  height: number;
  references: { at?: number; from?: number; to?: number }[];
  /** The last value of each series, or the value of each bar. */
  marks: {
    key: string;
    series: string;
    x: number;
    y: number;
    value: number;
    state: ModelRow["state"];
  }[];
  rows: Record<string, number>;
}

export interface PlotProps {
  model: ChartModel;
  scope: ChartScope;
  height: number;
  /** Builds the engine's definition for a width. Null until the width is known. */
  build: (width: number) => PlotDefinition;
  /** Rebuilds when one of these changes. */
  deps: readonly unknown[];
  references: ReturnType<typeof referenceValues>;
  /** The axis the numbers run along. */
  values: "x" | "y";
  /** Which numbers to write beside the marks. */
  numbers?: "ends" | "all";
  mark: "line" | "square";
  /** Shows a total in the tooltip. */
  total?: boolean;
  percent?: boolean;
  caption?: string;
  onSelect?: (row: ModelRow, series: string) => void;
  renderTooltip?: (row: ModelRow, series: string) => ReactNode;
  /** Where the numbers at the pointer are written. */
  readout?: Readout;
  /** What one chip stands for, when the bars are made of chips. */
  chip?: number;
  events?: readonly ChartEvent[];
  zoom?: ZoomState;
  className?: string;
}

/** Both show a tooltip beside the pointer. `above` also writes the numbers over the chart. */
export type Readout = "floating" | "above";

const LABEL_HEIGHT = 20;
/** A thin edge in the color of the page, so words stay readable where they cross a line. */
const HALO = "[-webkit-text-stroke:4px_var(--vera-plot-surface)] [paint-order:stroke_fill]";

/** Moves labels apart so that none cover each other, keeping them near their own line. */
export function spread(places: readonly number[], gap: number, top: number, bottom: number) {
  const order = places.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < order.length; i += 1) {
    const before = order[i - 1] as { y: number };
    const here = order[i] as { y: number };
    if (here.y - before.y < gap) here.y = before.y + gap;
  }
  const over = (order.at(-1)?.y ?? 0) - bottom;
  if (over > 0) {
    let limit = bottom;
    for (let i = order.length - 1; i >= 0; i -= 1) {
      const here = order[i] as { y: number };
      if (here.y > limit) here.y = limit;
      limit = here.y - gap;
    }
  }
  const out: number[] = [];
  for (const { y, i } of order) out[i] = Math.max(top, y);
  return out;
}

/**
 * The shared body of Vera's line, area and bar charts: the key, the drawing, the labels over it,
 * the tooltip, and the same numbers as a table.
 */
export function Plot({
  model,
  scope,
  height: given,
  build,
  deps,
  references,
  values,
  numbers,
  mark,
  total = false,
  percent = false,
  caption,
  onSelect,
  renderTooltip,
  readout = "above",
  chip,
  events,
  zoom,
  className,
}: PlotProps): ReactElement {
  const words = useWords("chart", chartWords);
  const settings = useFormat();
  const [box, width, node] = useWidth<HTMLDivElement>();
  const [placed, setPlaced] = useState<Placed | null>(null);
  const height = scope.height ?? given;
  const label = model.label || scope.title || words.chart;
  const { hidden, measuring, pick } = scope;
  const [own, setOwn] = useState<ModelRow | null>(null);
  const home = useId();
  const links = useChartLinks();
  const [listed, setListed] = useState<number | null>(null);
  const time = model.axis.kind === "time";
  // Someone points at this moment in another chart.
  const away = links?.at && links.at.home !== home && time ? links.at.ms : null;
  const told = away === null ? null : closest(model, away);
  const at = own ?? told;
  const setAt = (row: ModelRow | null) => {
    setOwn(row);
    if (links && time) links.setAt(row ? { ms: model.axis.at(row.x), home } : null);
  };
  const drag = useDragZoom(zoom, placed, model, measuring);
  // Names have no latest one to rest on, so their numbers stay beside the pointer.
  const above = readout === "above" && time && !renderTooltip;
  const eventAt =
    listed ??
    (at && events
      ? (nullable(events.findIndex((each) => closest(model, model.axis.at(each.at)) === at)) ??
        null)
      : null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `build` is new on each render
  const definition = useMemo(() => {
    const base = build(width || 640);
    const still = prefersReducedMotion(node);
    return defineChart({
      ...base,
      focusRing: false,
      motion: still ? false : { transition: DATA_SPRING },
      tooltip: {
        use: tooltip,
        portal,
        motion: still ? false : HAND_SPRING,
        // Beside the row, as high as the pointer.
        anchor: { x: "group-center", y: "pointer" },
        placement: ["right", "left", "top", "bottom"],
        offset: 14,
        sticky: !measuring && !onSelect && !above,
        formatGroup: (points: readonly PlotFocus[]) => speak(points, model, settings),
      },
    } as never) as unknown as PlotDefinition;
  }, [width, measuring, above, Boolean(onSelect), settings, ...deps]);

  const read = useCallback(
    ({ scene }: { scene: ChartScene<PlotPoint, number | string, number> }) => {
      const next = place(scene, references, values, numbers, model);
      setPlaced((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    },
    [references, values, numbers, model],
  );

  const body = ({ points }: { points: readonly PlotFocus[] }) => {
    const first = points[0];
    if (!first) return null;
    const { row, series } = first.datum;
    if (renderTooltip) return renderTooltip(row, series);
    return (
      <PlotTooltip
        model={model}
        hidden={hidden}
        row={row}
        series={series}
        mark={mark}
        total={total}
        percent={percent}
        reverse={total && values === "y"}
      />
    );
  };

  if (scope.view === "table") return <ModelTable model={model} maxHeight={height + 40} />;

  const text = describe(model, settings, hidden);
  const many = model.series.length > 1;
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      {above ? (
        <ReadoutRow
          model={model}
          scope={scope}
          at={own ? null : told}
          mark={mark}
          total={total && !percent}
          label={words.seriesOf(label)}
        />
      ) : (
        many && (
          <ChartKey
            items={model.series}
            hidden={hidden}
            onToggle={scope.toggle}
            onActiveChange={scope.setActive}
            mark={mark}
            label={words.seriesOf(label)}
          />
        )
      )}
      <div
        ref={box}
        {...drag.props}
        className={cn("relative min-w-0", events?.length && "pt-2", zoom && "select-none")}
      >
        {placed && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {placed.references.map((each, i) =>
              each.from === undefined || each.to === undefined ? null : (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: they follow the app's own list
                  key={i}
                  className="absolute bg-plot-range"
                  style={
                    values === "y"
                      ? {
                          left: placed.left,
                          width: placed.width,
                          top: Math.min(each.from, each.to),
                          height: Math.abs(each.to - each.from),
                        }
                      : {
                          top: placed.top,
                          height: placed.height,
                          left: Math.min(each.from, each.to),
                          width: Math.abs(each.to - each.from),
                        }
                  }
                />
              ),
            )}
            <Picks scope={scope} placed={placed} values={values} />
            {told && !own && values === "y" && placed.rows[told.id] !== undefined && (
              <span
                style={{ left: placed.rows[told.id], top: placed.top, height: placed.height }}
                className="absolute w-px bg-plot-cursor"
              />
            )}
            {drag.band && (
              <span
                style={{ ...drag.band, top: placed.top, height: placed.height }}
                className="absolute border-x-[1.5px] border-plot-measure bg-plot-measure-background"
              />
            )}
          </div>
        )}
        <RendererChart
          renderer={RENDERER as never}
          definition={definition}
          ariaLabel={label}
          // A frame already says it in words above the chart.
          ariaDescription={scope.framed ? undefined : (text ?? undefined)}
          height={height}
          initialWidth={640}
          onRender={read}
          onSelect={(point) => {
            if (!point || drag.moved()) return;
            if (measuring) pick({ row: point.datum.row.id, series: point.datum.series });
            else onSelect?.(point.datum.row, point.datum.series);
          }}
          renderTooltipBody={body}
          onFocusGroupChange={(points) => setAt(points[0]?.datum.row ?? null)}
          className={cn(
            "font-condensed text-plot-tick",
            "[&_svg]:rounded-plot [&_svg]:outline-none [&_svg:focus-visible]:outline-2 [&_svg:focus-visible]:outline-offset-2 [&_svg:focus-visible]:outline-focus",
            (onSelect || measuring) && "cursor-pointer",
          )}
        />
        {placed && (
          <Labels
            model={model}
            placed={placed}
            references={references}
            values={values}
            numbers={
              // On a narrow chart the numbers at the ends have no margin to stand in.
              numbers === "ends" && width - placed.left - placed.width < 30 ? undefined : numbers
            }
            settings={settings}
            active={scope.active}
            caption={
              chip === undefined
                ? caption
                : words.oneChip(shortFormat(model, settings)(chip), caption)
            }
            at={at}
          >
            {events && <EventPins events={events} model={model} placed={placed} active={eventAt} />}
          </Labels>
        )}
      </div>
      {events && events.length > 0 && (
        <EventList events={events} model={model} active={eventAt} onActiveChange={setListed} />
      )}
      {zoom && <RangeZoom zoom={zoom} />}
      {!scope.framed && <SpokenTable model={model} />}
    </div>
  );
}

const nullable = (index: number) => (index < 0 ? undefined : index);

/** The row nearest to a moment, when that moment is inside the chart. */
function closest(model: ChartModel, ms: number): ModelRow | null {
  const places = model.rows.map((row) => model.axis.at(row.x));
  const first = places[0] ?? 0;
  const last = places.at(-1) ?? 0;
  const slack = (last - first) / Math.max(1, places.length - 1) / 2;
  if (ms < first - slack || ms > last + slack) return null;
  let best = 0;
  places.forEach((at, i) => {
    if (Math.abs(at - ms) < Math.abs((places[best] as number) - ms)) best = i;
  });
  return model.rows[best] ?? null;
}

/** Dragging across a chart picks the period to look at. Touch keeps its own drag, for reading. */
function useDragZoom(
  zoom: ZoomState | undefined,
  placed: Placed | null,
  model: ChartModel,
  measuring: boolean,
) {
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  const [band, setBand] = useState<{ left: number; width: number } | null>(null);
  const off = !zoom || !placed || measuring;
  const inside = (event: PointerEvent<HTMLElement>) =>
    event.clientX - event.currentTarget.getBoundingClientRect().left;
  const props = off
    ? {}
    : {
        onPointerDown: (event: PointerEvent<HTMLElement>) => {
          moved.current = false;
          if (event.pointerType !== "touch" && event.button === 0) start.current = inside(event);
        },
        onPointerMove: (event: PointerEvent<HTMLElement>) => {
          if (start.current === null) return;
          const x = inside(event);
          if (Math.abs(x - start.current) < 8 && !moved.current) return;
          if (!moved.current) event.currentTarget.setPointerCapture?.(event.pointerId);
          moved.current = true;
          const clamp = (n: number) =>
            Math.max(placed.left, Math.min(placed.left + placed.width, n));
          const from = clamp(Math.min(x, start.current));
          setBand({ left: from, width: clamp(Math.max(x, start.current)) - from });
        },
        onPointerUp: () => {
          start.current = null;
          if (!band) return;
          setBand(null);
          const rows = model.rows.filter((row) => {
            const spot = placed.rows[row.id];
            return spot !== undefined && spot >= band.left && spot <= band.left + band.width;
          });
          const first = rows[0];
          const last = rows.at(-1);
          // Fewer than three places leave nothing to look at.
          if (first && last && rows.length > 2)
            zoom.setRange([model.axis.at(first.x), model.axis.at(last.x)]);
        },
        onPointerCancel: () => {
          start.current = null;
          setBand(null);
        },
      };
  return { props, band, moved: () => moved.current };
}

function place(
  scene: ChartScene<PlotPoint, number | string, number>,
  references: ReturnType<typeof referenceValues>,
  values: "x" | "y",
  numbers: "ends" | "all" | undefined,
  model: ChartModel,
): Placed {
  const { chart, scales, points } = scene;
  const value = scales[values];
  const round = (n: number) => Math.round(n * 10) / 10;
  const map = (n: number | undefined) =>
    n === undefined || !value ? undefined : round(value.map(n));
  const marks = new Map<string, Placed["marks"][number]>();
  const rows: Record<string, number> = {};
  for (const point of points) {
    const { row, series, value: number } = point.datum;
    const along = values === "y" ? point.x : point.y;
    rows[row.id] = round(along);
    if (!numbers || number === null) continue;
    const key = numbers === "ends" ? series : `${series} ${row.id}`;
    const spot = {
      key,
      series,
      x: round(point.x),
      y: round(point.y),
      value: number,
      state: row.state,
    };
    const before = marks.get(key);
    if (!before || spot.x >= before.x) marks.set(key, spot);
  }
  // Rows hold a bar's own middle when bars stand side by side; the group's middle reads better.
  if (model.series.length > 1) {
    const across = scales[values === "y" ? "x" : "y"];
    for (const row of model.rows) {
      const at = across?.map(
        model.axis.kind === "time" && !across.bandwidth ? model.axis.at(row.x) : row.id,
      );
      if (at !== undefined && Number.isFinite(at)) rows[row.id] = round(at);
    }
  }
  return {
    left: round(chart.x),
    top: round(chart.y),
    width: round(chart.width),
    height: round(chart.height),
    references: references.map(({ at, from, to }) => ({
      at: map(at),
      from: map(from),
      to: map(to),
    })),
    marks: [...marks.values()],
    rows,
  };
}

function Picks({
  scope,
  placed,
  values,
}: {
  scope: ChartScope;
  placed: Placed;
  values: "x" | "y";
}): ReactElement | null {
  const at = scope.picks.flatMap((pick) => {
    const spot = placed.rows[pick.row];
    return spot === undefined ? [] : [spot];
  });
  if (at.length === 0) return null;
  const low = Math.min(...at);
  const high = Math.max(...at);
  const upright = values === "y";
  const style = (from: number, size: number) =>
    upright
      ? { left: from, width: size, top: placed.top, height: placed.height }
      : { top: from, height: size, left: placed.left, width: placed.width };
  return (
    <>
      {at.length > 1 && (
        <span className="absolute bg-plot-measure-background" style={style(low, high - low)} />
      )}
      {[...new Set(at)].map((spot) => (
        <span key={spot} className="absolute bg-plot-measure" style={style(spot - 0.75, 1.5)} />
      ))}
    </>
  );
}

/** The words over a chart: its unit, its reference lines, and the numbers worth reading. */
function Labels({
  model,
  placed,
  references,
  values,
  numbers,
  settings,
  active,
  caption,
  at,
  children,
}: {
  model: ChartModel;
  placed: Placed;
  /** More to write or draw over the chart. */
  children?: ReactNode;
  references: ReturnType<typeof referenceValues>;
  values: "x" | "y";
  numbers: "ends" | "all" | undefined;
  settings: FormatSettings;
  active: string | null;
  caption: string | undefined;
  at: ModelRow | null;
}): ReactElement {
  const short = shortFormat(model, settings);
  const upright = values === "y";
  const ends =
    numbers === "ends"
      ? spread(
          placed.marks.map((each) => each.y),
          LABEL_HEIGHT,
          placed.top,
          placed.top + placed.height,
        )
      : [];
  const words = useWords("chart", chartWords);
  const slide =
    "transition-[left,top,opacity] duration-(--words-ms) ease-(--words-ease) reduced-motion:transition-none";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ "--words-ms": `${WORDS.ms}ms`, "--words-ease": WORDS.easing } as CSSProperties}
    >
      {caption && (
        <span className="absolute start-0 top-0 type-helper-01 text-plot-tick">{caption}</span>
      )}
      {children}
      {upright && model.axis.kind === "time" && <RulerEdge model={model} placed={placed} at={at} />}
      {placed.references.map((spot, i) => {
        const line = references[i]?.line;
        if (!line) return null;
        const reference = references[i];
        const written = line.hideValue
          ? ""
          : reference?.at !== undefined
            ? ` ${short(reference.at)}`
            : ` ${words.range(short(reference?.from as number), short(reference?.to as number))}`;
        const at = spot.at ?? Math.min(spot.from as number, spot.to as number);
        return (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: they follow the app's own list
            key={i}
            style={
              upright
                ? { left: placed.left + 4, top: spot.at === undefined ? at + 3 : at - 19 }
                : { left: at, top: placed.top - 20 }
            }
            className={cn(
              "absolute max-w-[70%] truncate px-1 type-label-01 text-plot-reference-text tabular-nums",
              HALO,
              !upright && "-translate-x-1/2",
              slide,
            )}
          >
            {line.label}
            <span className="font-semibold">{written}</span>
          </span>
        );
      })}
      {placed.marks.map((spot, i) => {
        const paint = model.series.find((each) => each.key === spot.series)?.color ?? 1;
        const faded = active !== null && active !== spot.series;
        const look = cn(
          HALO,
          "absolute type-label-01 font-semibold whitespace-nowrap text-plot-series-text tabular-nums",
          faded && "opacity-30",
          slide,
        );
        if (numbers === "ends")
          return (
            <span
              key={spot.key}
              // A flag in the color of its line, so nobody has to go back to the key.
              className={cn(
                "absolute flex h-[18px] -translate-y-1/2 items-center gap-1 rounded-[3px] border-[1.5px] bg-(--vera-plot-surface) px-1",
                "type-label-01 font-semibold whitespace-nowrap text-plot-series-text tabular-nums",
                faded && "opacity-30",
                slide,
              )}
              style={{ left: spot.x + 8, top: ends[i], borderColor: chartColor(paint) }}
            >
              {short(spot.value)}
              {spot.state === "so-far" && (
                <span className="font-normal text-plot-note">{words.notOver}</span>
              )}
            </span>
          );
        const under = spot.value < 0;
        return (
          <span
            key={spot.key}
            className={cn(
              look,
              upright
                ? cn("-translate-x-1/2", under ? "pt-1" : "-translate-y-full pb-0.5")
                : cn("-translate-y-1/2", under ? "-translate-x-full pe-1.5" : "ps-1.5"),
            )}
            style={{ left: spot.x, top: spot.y }}
          >
            {short(spot.value)}
          </span>
        );
      })}
    </div>
  );
}

const HAND = springEasing(HAND_SPRING.stiffness, HAND_SPRING.damping);

/**
 * The foot of a chart over time, marked like a ruler: a notch for every reading, and a flag with
 * the date that runs along it under the pointer.
 */
function RulerEdge({
  model,
  placed,
  at,
}: {
  model: ChartModel;
  placed: Placed;
  at: ModelRow | null;
}): ReactElement {
  const foot = placed.top + placed.height;
  const dense = model.rows.length > placed.width / 5;
  const here = at ? placed.rows[at.id] : undefined;
  const [last, setLast] = useState<{ at: ModelRow; spot: number } | null>(null);
  if (at && here !== undefined && (last?.at !== at || last.spot !== here))
    setLast({ at, spot: here });
  const flag = at && here !== undefined ? { at, spot: here } : last;
  return (
    <>
      {!dense &&
        model.rows.map((row) => {
          const spot = placed.rows[row.id];
          if (spot === undefined) return null;
          return (
            <span
              key={row.id}
              style={{ left: spot, top: foot }}
              className={cn(
                "absolute w-px -translate-x-1/2 transition-[height,width,background-color] duration-fast-02 reduced-motion:transition-none",
                row.id === at?.id ? "h-2 w-0.5 bg-plot-measure" : "h-1 bg-plot-axis",
              )}
            />
          );
        })}
      {flag && (
        <span
          style={{
            left: 0,
            top: foot + 6,
            translate: `calc(${Math.max(placed.left, flag.spot)}px - 50%) 0`,
            transitionDuration: at ? `${HAND.ms}ms, 70ms` : "0ms, 110ms",
            transitionTimingFunction: `${HAND.easing}, linear`,
          }}
          className={cn(
            "absolute flex h-5 items-center rounded-[3px] bg-tooltip-background px-1.5 type-label-01 whitespace-nowrap text-tooltip-text tabular-nums",
            "transition-[translate,opacity] reduced-motion:transition-none",
            !at && "opacity-0",
          )}
        >
          {model.axis.short(flag.at.x)}
        </span>
      )}
    </>
  );
}

/**
 * The latest finished numbers, written over the chart like a headline. They stay still while
 * people point at this chart, because the tooltip says what is there. When people point at a
 * linked chart, these numbers go to the same moment.
 */
function ReadoutRow({
  model,
  scope,
  at,
  mark,
  total,
  label,
}: {
  model: ChartModel;
  scope: ChartScope;
  at: ModelRow | null;
  mark: "line" | "square";
  total: boolean;
  label: string;
}): ReactElement {
  const settings = useFormat();
  const words = useWords("chart", chartWords);
  const known = model.rows.filter((each) => !each.state);
  const row = at ?? known.at(-1) ?? model.rows.at(-1);
  const format = exactFormat(model);
  const shown = model.series.filter((each) => !scope.hidden.has(each.key));
  const only = model.series.length === 1 ? model.series[0] : undefined;
  const value = only && row?.values[only.key];
  const before = only && row && previous(model, row, only.key);
  return (
    <div className="flex min-h-7 flex-wrap items-baseline gap-x-3 gap-y-0.5">
      {only ? (
        <span className="type-heading-03 text-plot-series-text">
          <RollingNumber {...format} value={value} emptyLabel={words.noData} />
        </span>
      ) : (
        <ChartKey
          items={model.series}
          hidden={scope.hidden}
          onToggle={scope.toggle}
          onActiveChange={scope.setActive}
          mark={mark}
          label={label}
          values={Object.fromEntries(
            model.series.map((each) => [
              each.key,
              <RollingNumber
                key={each.key}
                {...format}
                value={row?.values[each.key]}
                emptyLabel={words.noData}
                className="font-semibold"
              />,
            ]),
          )}
        />
      )}
      <span className="type-label-01 text-plot-note">
        {row?.label}
        {row?.state && `, ${words[row.state]}`}
        {total &&
          row &&
          ` · ${words.totalIs(
            formatValue(
              shown.reduce((sum, each) => sum + (row.values[each.key] ?? 0), 0),
              format,
              settings,
            ),
          )}`}
        {before &&
          value !== null &&
          value !== undefined &&
          !row?.state &&
          ` · ${compare(before, value, model, settings)}`}
      </span>
    </div>
  );
}

/** Numbers beside a mark: short, and without the currency, which the caption already says. */
export function shortFormat(
  model: ChartModel,
  settings: FormatSettings,
): (value: number) => string {
  const all = model.rows.flatMap((row) =>
    Object.values(row.values).filter((value): value is number => value !== null),
  );
  return readValues(all, model.format, settings).tick;
}

function PlotTooltip({
  model,
  hidden,
  row,
  series,
  mark,
  total,
  percent,
  reverse,
}: {
  model: ChartModel;
  hidden: ReadonlySet<string>;
  row: ModelRow;
  series: string;
  mark: "line" | "square";
  total: boolean;
  percent: boolean;
  reverse: boolean;
}): ReactElement {
  const settings = useFormat();
  const words = useWords("chart", chartWords);
  const shown = model.series.filter((each) => !hidden.has(each.key));
  const sum = shown.reduce((all, each) => all + (row.values[each.key] ?? 0), 0);
  const write = (value: number, options: FormatValueOptions = exactFormat(model)) =>
    formatValue(value, options, settings);
  const rows = shown.map((each) => {
    const value = row.values[each.key];
    return {
      key: each.key,
      name: each.name,
      color: each.color,
      mark: each.mark,
      value:
        value === null || value === undefined
          ? null
          : percent && sum
            ? `${write(value)} (${write(value / sum, { type: "percent", decimals: 0 })})`
            : write(value),
    };
  });
  // The top of the stack is the top of the list.
  if (reverse) rows.reverse();
  const only = shown.length === 1 ? shown[0] : undefined;
  const before = only && previous(model, row, only.key);
  const value = only && row.values[only.key];
  return (
    <ChartTooltip
      title={row.label}
      state={row.state && words[row.state]}
      rows={rows}
      active={series}
      mark={mark}
      footer={
        total && shown.length > 1 ? (
          <span className="flex justify-between gap-4">
            <span>{words.total}</span>
            <span className="font-semibold text-plot-tip-text tabular-nums">{write(sum)}</span>
          </span>
        ) : before && value !== null && value !== undefined && !row.state ? (
          compare(before, value, model, settings)
        ) : undefined
      }
    />
  );
}

/** "Up 3% on November". */
function compare(
  before: { row: ModelRow; value: number },
  value: number,
  model: ChartModel,
  settings: FormatSettings,
): string {
  const words = wordsFor("chart", chartWords, settings);
  const change = describeChange(before.value, value, model.format, settings);
  return change.direction === "level"
    ? words.levelWith(before.row.spoken)
    : words.comparedWith(change.text, before.row.spoken);
}

function previous(model: ChartModel, row: ModelRow, key: string) {
  if (model.axis.kind !== "time") return undefined;
  const before = model.rows[model.rows.indexOf(row) - 1];
  const value = before?.values[key];
  return before && value !== null && value !== undefined ? { row: before, value } : undefined;
}

/** What screen readers hear at a point: the place, then each series and its value. */
function speak(points: readonly PlotFocus[], model: ChartModel, settings: FormatSettings): string {
  const row = points[0]?.datum.row;
  if (!row) return "";
  const seen = new Set<string>();
  const parts = points.flatMap(({ datum }) => {
    if (datum.value === null || seen.has(datum.series)) return [];
    seen.add(datum.series);
    const name = model.series.find((each) => each.key === datum.series)?.name;
    return [`${name}: ${formatValue(datum.value, model.format, settings)}`];
  });
  return [
    `${row.label}${row.state ? `, ${wordsFor("chart", chartWords, settings)[row.state]}` : ""}`,
    ...parts,
  ].join("\n");
}
