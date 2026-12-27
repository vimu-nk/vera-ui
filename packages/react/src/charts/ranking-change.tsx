import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { writeCount } from "../lib/count";
import { hint } from "../lib/hint";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { appears } from "./appear";
import { rankingChangeWords } from "./chart.words";
import { type ChartColor, chartColor, colorAt } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { drawnModel } from "./model";
import { writers } from "./words";

export interface RankingChangeProps extends DrawnChartProps {
  /** The periods, oldest first, in Title Case: "Q1", "Q2". */
  periods: readonly string[];
  /** Each one's amount for each period. The highest is first. Nothing leaves it out that time. */
  items: readonly { label: string; values: readonly (number | null)[]; color?: ChartColor }[];
  /** The values are places already: 1 is first. */
  ranked?: boolean;
  /** Which lines keep their color. @default the ones that moved the most, up to three */
  highlight?: readonly string[];
  onSelect?: (label: string) => void;
}

const ROW = 36;

/** Who moved up or down between periods: best branches by quarter, top customers by year. */
export function RankingChange({
  label,
  periods,
  items,
  ranked = false,
  highlight,
  format = {},
  onSelect,
  className,
}: RankingChangeProps): ReactElement {
  const words = useWords("rankingChange", rankingChangeWords);
  const ranks = items.map((item) =>
    periods.map((_, p) => {
      const own = item.values[p] ?? null;
      if (own === null) return null;
      if (ranked) return own;
      return 1 + items.filter((other) => (other.values[p] ?? -Infinity) > own).length;
    }),
  );
  const lines = items.map((item, i) => {
    const places = ranks[i] as (number | null)[];
    const known = places.filter((place): place is number => place !== null);
    return { item, places, move: (known[0] ?? 0) - (known.at(-1) ?? 0) };
  });
  const movers = [...lines]
    .filter((line) => line.move !== 0)
    .sort((a, b) => Math.abs(b.move) - Math.abs(a.move))
    .slice(0, 3)
    .map((line) => line.item.label);
  const lit = highlight ?? movers;
  const paint = (name: string) => {
    const own = items.find((item) => item.label === name)?.color;
    const at = lit.indexOf(name);
    return own ?? (at < 0 ? ("other" as const) : colorAt(at));
  };
  const placesIn = (move: number, locale?: string) =>
    words.places(Math.abs(move), writeCount(Math.abs(move), locale));
  const { model, scope, settings } = useDrawn((s) => {
    const up = [...lines].sort((a, b) => b.move - a.move)[0];
    const down = [...lines].sort((a, b) => a.move - b.move)[0];
    const last = lines.find((line) => line.places.at(-1) === 1);
    return drawnModel(
      {
        label,
        series: periods.map((period) => ({ key: period, name: period, write: String })),
        rows: lines.map((line) => ({
          id: line.item.label,
          label: line.item.label,
          values: Object.fromEntries(periods.map((p, n) => [p, line.places[n] ?? null])),
        })),
        format: {},
        takeaway: last
          ? [
              words.first(last.item.label),
              up && up.move > 0 && words.climbed(up.item.label, placesIn(up.move, s.locale)),
              down && down.move < 0 && words.fell(down.item.label, placesIn(down.move, s.locale)),
            ]
              .filter(Boolean)
              .join(" ")
          : null,
      },
      s,
    );
  });
  const { full } = writers(format, settings);
  const [box, measured] = useWidth<HTMLDivElement>();
  const most = Math.max(1, ...ranks.flat().filter((rank): rank is number => rank !== null));
  const longest = Math.max(0, ...items.map((item) => item.label.length));
  const names = Math.min(Math.max(72, longest * 7 + 12), (measured || 640) * 0.3);
  const plot = Math.max(80, (measured || 640) - names - 24);
  const x = (p: number) => 14 + (periods.length > 1 ? (p / (periods.length - 1)) * (plot - 28) : 0);
  const y = (rank: number) => (rank - 0.5) * ROW;
  const said = (move: number) =>
    move === 0
      ? words.noChange
      : (move > 0 ? words.up : words.down)(placesIn(move, settings.locale));

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={onSelect}
      marks={lines.map((line) => ({
        id: line.item.label,
        title: line.item.label,
        rows: periods.map((period, p) => {
          const rank = line.places[p] ?? null;
          const amount = line.item.values[p] ?? null;
          return {
            key: period,
            name: period,
            value:
              rank === null
                ? words.notPlaced
                : ranked || amount === null
                  ? `#${rank}`
                  : `#${rank}, ${full(amount)}`,
          };
        }),
        footer: said(line.move),
      }))}
    >
      {(active) => (
        <div ref={box} className="flex min-w-0 flex-col">
          <div aria-hidden="true" className="relative h-6 type-helper-01 text-plot-tick">
            {periods.map((period, p) => (
              <span
                key={period}
                style={{ left: x(p) }}
                className="absolute -translate-x-1/2 whitespace-nowrap first:-translate-x-3.5"
              >
                {period}
              </span>
            ))}
          </div>
          <div className="relative" style={{ height: most * ROW }}>
            <svg
              width={plot}
              height={most * ROW}
              aria-hidden="true"
              className={cn("absolute inset-0 overflow-visible", appears)}
            >
              {/* The quiet ones first, so the ones that matter lie on top. */}
              {[...lines]
                .sort(
                  (a, b) =>
                    Number(lit.includes(a.item.label) || active === a.item.label) -
                    Number(lit.includes(b.item.label) || active === b.item.label),
                )
                .map((line) => {
                  const name = line.item.label;
                  const strong = active ? active === name : lit.includes(name);
                  let d = "";
                  let last: number | null = null;
                  line.places.forEach((place, p) => {
                    if (place !== null) {
                      const mid = (x(p) - x(p - 1)) / 2;
                      d +=
                        last === null
                          ? `M${x(p)},${y(place)}`
                          : `C${x(p) - mid},${y(last)} ${x(p) - mid},${y(place)} ${x(p)},${y(place)}`;
                    }
                    last = place;
                  });
                  return (
                    <g key={name} data-mark={name}>
                      <path d={d} className="fill-none stroke-transparent" strokeWidth={18} />
                      <path
                        d={d}
                        stroke={chartColor(
                          active === name && !lit.includes(name) ? 1 : paint(name),
                        )}
                        strokeWidth={strong ? 3 : 1.5}
                        strokeLinecap="round"
                        className={cn(
                          "fill-none transition-[stroke-width,opacity,stroke] duration-fast-02",
                          !strong && (active ? "opacity-30" : "opacity-60"),
                        )}
                      />
                    </g>
                  );
                })}
            </svg>
            {lines.map((line) => {
              const name = line.item.label;
              const strong = active ? active === name : lit.includes(name);
              const place = line.places.findLast((each) => each !== null) ?? 1;
              return (
                <div key={name} data-mark={name} className="contents">
                  {line.places.map((rank, p) =>
                    rank === null ? null : (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: one for each period
                        key={p}
                        aria-hidden="true"
                        style={{
                          left: x(p),
                          top: y(rank),
                          ...drawnMotion,
                          ...(strong && {
                            borderColor: chartColor(
                              active === name && !lit.includes(name) ? 1 : paint(name),
                            ),
                          }),
                        }}
                        className={cn(
                          "absolute flex h-5 min-w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-drawing px-1 type-label-01 font-semibold tabular-nums",
                          "transition-[left,top,border-color] reduced-motion:transition-none",
                          strong
                            ? "z-1 border-2 bg-(--vera-plot-surface) text-plot-series-text"
                            : "bg-drawing-group text-drawing-group-text",
                        )}
                      >
                        {rank}
                      </span>
                    ),
                  )}
                  <span
                    {...hint(name, { whenCut: true })}
                    style={{ left: plot + 10, top: y(place), maxWidth: names, ...drawnMotion }}
                    className={cn(
                      "absolute -translate-y-1/2 truncate type-label-01 text-plot-series-text transition-[top] reduced-motion:transition-none",
                      strong && "font-semibold",
                    )}
                  >
                    {name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Drawing>
  );
}
