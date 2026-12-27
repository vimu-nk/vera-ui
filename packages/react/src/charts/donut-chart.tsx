import { type ReactElement, type ReactNode, useMemo, useState } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { arcPath } from "../lib/arc";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { chartWords, donutChartWords } from "./chart.words";
import { ModelTable } from "./chart-table";
import { type ChartColor, chartColor, colorAt } from "./colors";
import { buildModel, describe } from "./model";
import { useChartScope } from "./scope";

export interface DonutSlice {
  /** In Title Case: "Permanent". */
  label: string;
  value: number;
  /** @default the next chart color */
  color?: ChartColor;
}

export interface DonutChartProps {
  /** What is being split, in Title Case: "Headcount by Contract". */
  label?: string;
  /** One slice for each part. */
  slices: readonly DonutSlice[];
  format?: FormatValueOptions;
  /** The words under the total in the middle: "People". */
  totalLabel?: string;
  /** Your own words in the middle, in place of the total. */
  center?: ReactNode;
  /** Gathers the smallest slices into "Other" past this many. @default 5 */
  limit?: number;
  /** @default 200 */
  size?: number;
  /** Makes each row of the key a button: open its detail. */
  onSelect?: (slice: DonutSlice) => void;
  className?: string;
}

const GAP = 1.6;
/** How long the whole ring takes to turn open, in milliseconds. */
const SWEEP = 700;

/**
 * Parts of one whole, when one or two parts are the story. The numbers are in the key beside it,
 * because people can't judge angles well. For more than five parts, a Bar List reads better.
 */
export function DonutChart({
  label = "",
  slices,
  format,
  totalLabel,
  center,
  limit = 5,
  size = 200,
  onSelect,
  className,
}: DonutChartProps): ReactElement {
  const words = useWords("donutChart", donutChartWords);
  const shared = useWords("chart", chartWords);
  const settings = useFormat();
  const [pointed, setPointed] = useState<string | null>(null);

  const rows = useMemo(() => {
    const known = slices
      .map((slice, i) => ({ ...slice, color: slice.color ?? colorAt(i), other: false }))
      .filter((slice) => slice.value > 0)
      .sort((a, b) => b.value - a.value);
    if (known.length <= limit) return known;
    const rest = known.slice(limit - 1);
    return [
      ...known.slice(0, limit - 1),
      {
        label: words.other,
        value: rest.reduce((sum, slice) => sum + slice.value, 0),
        color: "other" as const,
        other: true,
      },
    ];
  }, [slices, limit, words]);
  const formatKey = JSON.stringify(format);
  const model = useMemo(
    () =>
      buildModel(
        {
          label,
          data: rows.map((row) => ({ name: row.label, value: row.value })),
          x: "name",
          series: [{ key: "value", name: totalLabel ?? shared.value }],
          format: formatKey ? JSON.parse(formatKey) : undefined,
        },
        "share",
        settings,
      ),
    [label, rows, totalLabel, formatKey, settings, shared],
  );
  const scope = useChartScope(model);
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const width = scope.height ? Math.min(scope.height, 360) : size;

  if (scope.view === "table") return <ModelTable model={model} />;

  const write = (value: number, options = format) => formatValue(value, options, settings);
  const share = (value: number) =>
    write(total ? value / total : 0, { type: "percent", decimals: 0 });
  const short = (value: number) =>
    write(value, value >= 100_000 ? { ...format, compact: true, decimals: undefined } : format);
  const now = rows.find((row) => row.label === pointed);
  let angle = 0;
  const arcs = rows.map((row) => {
    const start = angle;
    angle += (row.value / (total || 1)) * 360;
    return { ...row, start, end: angle };
  });
  const point = (name: string | null) => () => setPointed(name);

  return (
    <figure
      aria-label={label || scope.title || words.label}
      className={cn("@container min-w-0", className)}
    >
      <div className="flex flex-col items-center gap-x-8 gap-y-4 @sm:flex-row">
        <div className="relative shrink-0" style={{ width, height: width }}>
          <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full overflow-visible">
            {rows.length === 0 && (
              <circle
                cx="50"
                cy="50"
                r="41"
                strokeWidth="16"
                className="fill-none stroke-share-rest"
              />
            )}
            {arcs.map((arc) => {
              const whole = arcs.length === 1;
              const out = pointed === arc.label;
              return (
                <path
                  key={arc.label}
                  d={
                    whole
                      ? `${arcPath(50, 50, 41, 0, 180)}${arcPath(50, 50, 41, 180, 360)}`
                      : arcPath(
                          50,
                          50,
                          41,
                          arc.start + GAP / 2,
                          Math.max(arc.start + GAP / 2 + 0.4, arc.end - GAP / 2),
                        )
                  }
                  stroke={chartColor(arc.color)}
                  strokeWidth={out ? 18 : 15}
                  pathLength={1}
                  // Each part turns open where the one before it stops.
                  style={{
                    animationDuration: `${((arc.end - arc.start) / 360) * SWEEP}ms`,
                    animationDelay: `${(arc.start / 360) * SWEEP}ms`,
                  }}
                  onPointerEnter={point(arc.label)}
                  onPointerLeave={point(null)}
                  className={cn(
                    "fill-none transition-[stroke-width,opacity] duration-fast-02 reduced-motion:transition-none",
                    "animate-chart-sweep reduced-motion:animate-none",
                    pointed !== null && !out && "opacity-35",
                  )}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-[20%] flex flex-col items-center justify-center text-center">
            {now ? (
              <>
                <span className="type-metric-01 text-plot-series-text tabular-nums">
                  {share(now.value)}
                </span>
                <span className="line-clamp-2 type-helper-01 text-plot-note">{now.label}</span>
              </>
            ) : (
              (center ?? (
                <>
                  <span className="type-metric-01 text-plot-series-text tabular-nums">
                    {short(total)}
                  </span>
                  <span className="line-clamp-2 type-helper-01 text-plot-note">
                    {totalLabel ?? shared.total}
                  </span>
                </>
              ))
            )}
          </div>
        </div>
        <ul className="flex w-full min-w-0 flex-col type-body-compact-01 @sm:w-auto @sm:min-w-48 @sm:max-w-80 @sm:flex-1">
          {rows.map((row) => {
            const inside = (
              <>
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: chartColor(row.color) }}
                  className="size-2.5 shrink-0 rounded-[2px]"
                />
                <span className="min-w-0 flex-1 break-words text-start">{row.label}</span>
                <span className="font-semibold text-share-value tabular-nums">
                  {write(row.value)}
                </span>
                <span className="w-9 text-end text-share-percent tabular-nums">
                  {share(row.value)}
                </span>
              </>
            );
            const look = cn(
              "flex w-full min-h-8 items-center gap-2 rounded-plot px-2 text-share-label transition-colors duration-fast-02",
              pointed === row.label && "bg-plot-key-background-hover",
            );
            return (
              <li key={row.label} onPointerEnter={point(row.label)} onPointerLeave={point(null)}>
                {onSelect && !row.other ? (
                  <button
                    type="button"
                    onClick={() =>
                      onSelect({ label: row.label, value: row.value, color: row.color })
                    }
                    onFocus={point(row.label)}
                    onBlur={point(null)}
                    className={cn(
                      look,
                      "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-focus",
                    )}
                  >
                    {inside}
                  </button>
                ) : (
                  <span className={look}>{inside}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      {!scope.framed && <p className="sr-only">{describe(model, settings)}</p>}
    </figure>
  );
}
