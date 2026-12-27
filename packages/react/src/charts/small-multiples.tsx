import { type PointerEvent, type ReactElement, useState } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { RollingNumber } from "../rolling-number/rolling-number";
import { appears } from "./appear";
import { readValues } from "./axis";
import { chartWords, smallMultiplesWords } from "./chart.words";
import { ModelTable, SpokenTable } from "./chart-table";
import { type ChartColor, chartColor } from "./colors";
import { useSame } from "./drawing";
import { roundScale } from "./field";
import { buildModel, type ChartDataProps, describe, exactFormat } from "./model";
import { useChartScope } from "./scope";

export interface SmallMultiplesProps<Row> extends Omit<ChartDataProps<Row>, "forecastFrom"> {
  /** How each little chart is drawn. @default "area" */
  shape?: "line" | "area" | "bars";
  /** One scale for all, so that sizes can be compared. Turn off to compare only their shapes. @default true */
  sharedScale?: boolean;
  /** `highest` puts the one with the highest latest value first. @default "given" */
  sort?: "given" | "highest" | "lowest";
  /** A dashed line in every chart. */
  target?: number;
  /** One color for all, so that nobody looks for a meaning. @default 1 */
  color?: ChartColor;
  /** The narrowest a chart may get, in pixels. @default 180 */
  minWidth?: number;
  /** Of one chart. @default 72 */
  height?: number;
  onSelect?: (series: string) => void;
  className?: string;
}

/**
 * The same small chart again for every branch or team, for when one chart would have too many
 * lines. Pointing at a date in one shows that date in all of them.
 */
export function SmallMultiples<Row>({
  shape = "area",
  sharedScale = true,
  sort = "given",
  target,
  color = 1,
  minWidth = 180,
  height = 72,
  onSelect,
  className,
  ...props
}: SmallMultiplesProps<Row>): ReactElement {
  const words = useWords("smallMultiples", smallMultiplesWords);
  const shared = useWords("chart", chartWords);
  const settings = useFormat();
  const model = useSame(buildModel(props, "trend", settings));
  const scope = useChartScope(model);
  const [at, setAt] = useState<number | null>(null);
  const { rows, axis } = model;
  const finished = rows.findLastIndex((row) => !row.state);
  const here = at ?? (finished < 0 ? rows.length - 1 : finished);
  const row = rows[here];
  const valuesOf = (key: string) => rows.map((each) => each.values[key] ?? null);
  const latest = (key: string) => valuesOf(key)[finished < 0 ? rows.length - 1 : finished] ?? 0;
  const list = [...model.series];
  if (sort !== "given")
    list.sort((a, b) =>
      sort === "highest" ? latest(b.key) - latest(a.key) : latest(a.key) - latest(b.key),
    );
  const known = (keys: readonly string[]) =>
    keys.flatMap((key) => valuesOf(key).filter((value): value is number => value !== null));
  const domainOf = (keys: readonly string[]) =>
    roundScale(
      [...known(keys), ...(target === undefined ? [] : [target])],
      6,
      undefined,
      shape !== "line",
    ).domain;
  const all = domainOf(model.series.map((each) => each.key));
  const { tick } = readValues(all, model.format, settings);
  const format = exactFormat(model);
  const paint = chartColor(color);
  const x = (i: number) =>
    shape === "bars" ? ((i + 0.5) / rows.length) * 100 : (i / Math.max(1, rows.length - 1)) * 100;

  if (scope.view === "table") return <ModelTable model={model} maxHeight={scope.height ?? 360} />;

  const point = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    const next =
      shape === "bars" ? Math.floor(share * rows.length) : Math.round(share * (rows.length - 1));
    setAt(Math.max(0, Math.min(rows.length - 1, next)));
  };
  const text = describe(model, settings);

  return (
    <figure
      aria-label={model.label || scope.title || words.label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys move the date in every chart
      tabIndex={0}
      onKeyDown={(event) => {
        const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (event.target !== event.currentTarget || !by) return;
        event.preventDefault();
        setAt(Math.max(0, Math.min(rows.length - 1, here + by)));
      }}
      onBlur={() => setAt(null)}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-plot outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
        className,
      )}
    >
      <p aria-live="polite" className="type-label-01 text-plot-note">
        {row?.label}
        {row?.state === "so-far" && `, ${shared["so-far"]}`}
      </p>
      <ul
        className="grid gap-x-5 gap-y-5"
        style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minWidth}px), 1fr))` }}
      >
        {list.map((series) => {
          const values = valuesOf(series.key);
          const [low, high] = sharedScale ? all : domainOf([series.key]);
          const y = (value: number) => 100 - ((value - low) / (high - low || 1)) * 100;
          const value = values[here] ?? null;
          const runs: [number, number][][] = [];
          values.forEach((each, i) => {
            if (each === null) return;
            const spot: [number, number] = [x(i), y(each)];
            if (i > 0 && values[i - 1] !== null) runs.at(-1)?.push(spot);
            else runs.push([spot]);
          });
          const head = (
            <span className="flex items-baseline justify-between gap-2">
              <span className="min-w-0 truncate type-label-01 text-plot-series-text">
                {series.name}
              </span>
              <span className="type-heading-compact-01 text-plot-series-text">
                <RollingNumber {...format} value={value} emptyLabel={shared.noData} />
              </span>
            </span>
          );
          return (
            <li key={series.key} className="min-w-0">
              {onSelect ? (
                <button
                  type="button"
                  onClick={() => onSelect(series.key)}
                  className="block w-full cursor-pointer rounded-plot text-start outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus"
                >
                  {head}
                </button>
              ) : (
                head
              )}
              <div
                aria-hidden="true"
                onPointerMove={point}
                onPointerDown={point}
                onPointerLeave={(event) => event.pointerType !== "touch" && setAt(null)}
                style={{ height }}
                className="relative mt-1.5 border-b border-plot-axis"
              >
                <span className="absolute inset-x-0 top-0 h-px bg-plot-grid" />
                {!sharedScale || series === list[0] ? (
                  <span className="absolute start-0 top-0.5 font-condensed type-label-condensed-01 text-plot-tick">
                    {tick(high)}
                  </span>
                ) : null}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className={cn("absolute inset-0 size-full overflow-visible", appears)}
                >
                  {shape === "area" &&
                    runs.map((run) => (
                      <path
                        key={run[0]?.[0]}
                        d={`M${run.map((p) => p.join(",")).join("L")}L${run.at(-1)?.[0]},${y(Math.max(0, low))}L${run[0]?.[0]},${y(Math.max(0, low))}Z`}
                        style={{ fill: paint }}
                        fillOpacity={0.22}
                      />
                    ))}
                  {shape !== "bars" &&
                    runs.map((run) => (
                      <path
                        key={run[0]?.[0]}
                        d={`M${run.map((p) => p.join(",")).join("L")}`}
                        style={{ stroke: paint }}
                        className="fill-none"
                        strokeWidth={2}
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    ))}
                </svg>
                {shape === "bars" &&
                  values.map((each, i) =>
                    each === null ? null : (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: one for each date
                        key={i}
                        style={{
                          left: `calc(${(i / rows.length) * 100}% + 1px)`,
                          width: `calc(${100 / rows.length}% - 2px)`,
                          top: `${Math.min(y(each), y(0))}%`,
                          height: `${Math.abs(y(each) - y(0))}%`,
                          backgroundColor:
                            rows[i]?.state || (at !== null && here !== i)
                              ? `color-mix(in oklab, ${paint} 45%, transparent)`
                              : paint,
                        }}
                        className="absolute rounded-t-[2px] transition-[background-color] duration-fast-02"
                      />
                    ),
                  )}
                {target !== undefined && target >= low && target <= high && (
                  <span
                    style={{ top: `${y(target)}%` }}
                    className="absolute inset-x-0 border-t border-dashed border-plot-reference"
                  />
                )}
                {shape !== "bars" && value !== null && (
                  <>
                    {at !== null && (
                      <span
                        style={{ left: `${x(here)}%` }}
                        className="absolute inset-y-0 w-px bg-plot-cursor"
                      />
                    )}
                    <span
                      style={{ left: `${x(here)}%`, top: `${y(value)}%`, backgroundColor: paint }}
                      className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full outline-2 outline-(--vera-plot-surface)"
                    />
                  </>
                )}
              </div>
              <div
                aria-hidden="true"
                className="flex justify-between pt-1 font-condensed type-label-condensed-01 text-plot-tick"
              >
                <span>{rows[0] && axis.short(rows[0].x, true)}</span>
                <span>{rows.at(-1) && axis.short((rows.at(-1) as (typeof rows)[number]).x)}</span>
              </div>
            </li>
          );
        })}
      </ul>
      {target !== undefined && (
        <p className="flex items-center gap-1.5 type-helper-01 text-plot-tick">
          <span
            aria-hidden="true"
            className="w-4 border-t-[1.5px] border-dashed border-plot-reference"
          />
          {words.target(tick(target))}
        </p>
      )}
      {!scope.framed && (
        <>
          {text && <p className="sr-only">{text}</p>}
          <SpokenTable model={model} />
        </>
      )}
    </figure>
  );
}
