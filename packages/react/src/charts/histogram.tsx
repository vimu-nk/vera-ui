import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { appear, appears } from "./appear";
import { readValues } from "./axis";
import { chartWords, histogramWords } from "./chart.words";
import { niceUnit } from "./chips";
import { type ChartColor, chartColor } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { drawnModel } from "./model";
import { counter, quantile, writers } from "./words";

export interface HistogramProps extends DrawnChartProps {
  /** Every value, in any order. */
  values: readonly number[];
  /** How wide each range is. @default a round width that makes about ten */
  step?: number;
  /**
   * The highest value there can be, such as 100 for scores. The last range ends there and holds
   * it: "90 to 100". A higher value still gets a range. Use a `step` that ends there too.
   */
  max?: number;
  /** What is counted: ["student", "students"]. @default ["value", "values"] */
  noun?: readonly [one: string, many: string];
  /** Lines to compare with, such as a pass mark. */
  lines?: readonly { at: number; label: string }[];
  /** Marks the middle value. @default true */
  showMiddle?: boolean;
  /** Ranges below this value turn another color: the ones who did not pass. */
  splitAt?: number;
  /** What the two sides of `splitAt` are called. @default ["Below", "From Here Up"] */
  splitNames?: readonly [string, string];
  /** @default "solid" */
  bars?: "chips" | "solid";
  /** @default 240 */
  height?: number;
  onSelect?: (range: { from: number; to: number }) => void;
}

/** How values spread over ranges: exam scores, salaries, delivery times. */
export function Histogram({
  label,
  values,
  step,
  max,
  noun: givenNoun,
  lines = [],
  showMiddle = true,
  splitAt,
  splitNames: givenSplit,
  bars = "solid",
  format = {},
  height = 240,
  onSelect,
  className,
}: HistogramProps): ReactElement {
  const words = useWords("histogram", histogramWords);
  const shared = useWords("chart", chartWords);
  const noun = givenNoun ?? ([words.value, words.values] as const);
  const splitNames = givenSplit ?? ([words.below, words.fromHere] as const);
  const write = useCount();
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  const low = sorted[0] ?? 0;
  const high = sorted.at(-1) ?? 1;
  const ends = max !== undefined && high <= max;
  const wide = step ?? niceUnit(((ends ? max : high) - low || 1) / 11);
  const from = Math.floor((ends ? Math.min(low, max - wide) : low) / wide + 1e-9) * wide;
  const count = ends
    ? Math.max(1, Math.ceil((max - from) / wide - 1e-9))
    : Math.max(1, Math.floor((high - from) / wide + 1e-9) + 1);
  const bins = Array.from({ length: count }, (_, i) => ({
    from: Number((from + i * wide).toPrecision(12)),
    to: Number((from + (i + 1) * wide).toPrecision(12)),
    count: 0,
  }));
  for (const value of sorted) {
    const bin = bins[Math.min(count - 1, Math.floor((value - from) / wide + 1e-9))];
    if (bin) bin.count += 1;
  }
  const middle = quantile(sorted, 0.5);
  const under = splitAt === undefined ? 0 : sorted.filter((value) => value < splitAt).length;
  const { model, scope, settings } = useDrawn((s) => {
    const { full, share } = writers(format, s);
    const top = bins.reduce((a, b) => (b.count > a.count ? b : a));
    return drawnModel(
      {
        label,
        xLabel: words.range,
        series: [
          { key: "count", name: words.count },
          { key: "share", name: shared.share, write: (v) => share(v, 1) },
        ],
        rows: bins.map((bin, i) => ({
          id: String(i),
          label: shared.range(full(bin.from), full(bin.to)),
          values: { count: bin.count, share: sorted.length ? bin.count / sorted.length : 0 },
        })),
        takeaway:
          sorted.length === 0
            ? null
            : `${words.half(counter(s.locale)(sorted.length, ...noun), full(middle))} ${words.most(full(top.from), full(top.to))}`,
      },
      s,
    );
  });
  const { full, share } = writers(format, settings);
  const { tick, caption } = readValues(
    bins.map((bin) => bin.to),
    format,
    settings,
  );
  const most = Math.max(1, ...bins.map((bin) => bin.count));
  const unit = Math.max(1, niceUnit(most / 14));
  const top = Math.ceil(most / unit) * unit;
  const tall = scope.height ?? height;
  const end = from + count * wide;
  const at = (value: number) => ((value - from) / (end - from)) * 100;
  const colorOf = (bin: (typeof bins)[number]): ChartColor =>
    splitAt !== undefined && bin.to <= splitAt ? 2 : 1;
  const every = Math.max(1, Math.ceil((count + 1) / 12));
  const compare = [
    ...lines,
    ...(showMiddle && sorted.length > 0 ? [{ at: middle, label: words.middle(full(middle)) }] : []),
  ].filter((line) => line.at >= from && line.at <= end);

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect &&
        ((id) => {
          const bin = bins[Number(id)];
          if (bin) onSelect({ from: bin.from, to: bin.to });
        })
      }
      header={
        splitAt !== undefined && (
          <ul
            aria-label={words.ranges}
            className="flex flex-wrap gap-x-4 type-label-01 text-plot-key-text"
          >
            {splitNames.map((each, i) => (
              <li key={each} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: chartColor(i === 0 ? 2 : 1) }}
                  className="size-2.5 rounded-[2px]"
                />
                {each}
                <span className="font-semibold tabular-nums">
                  {i === 0 ? under : sorted.length - under}
                </span>
              </li>
            ))}
          </ul>
        )
      }
      marks={bins.map((bin, i) => ({
        id: String(i),
        title: shared.range(full(bin.from), full(bin.to)),
        rows: [
          {
            key: "count",
            name: noun[1].charAt(0).toUpperCase() + noun[1].slice(1),
            value: write(bin.count),
            color: colorOf(bin),
          },
        ],
        footer: words.ofAll(share(sorted.length ? bin.count / sorted.length : 0)),
      }))}
    >
      {(active) => (
        <div className="flex flex-col gap-1">
          <span aria-hidden="true" className="type-helper-01 text-plot-tick">
            {bars === "chips"
              ? shared.oneChip(counter(settings.locale)(unit, ...noun))
              : words.numberOf(noun[1])}
          </span>
          <div
            className={cn("relative", compare.length > 0 ? "mt-6" : "mt-5")}
            style={{ height: tall }}
          >
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-plot-axis" />
            <div className="absolute inset-0 flex">
              {bins.map((bin, i) => {
                const id = String(i);
                const chips = bars === "chips" ? Math.ceil(bin.count / unit - 1e-9) : 1;
                return (
                  <div
                    key={bin.from}
                    data-mark={id}
                    className={cn(
                      "relative min-w-0 flex-1 rounded-t-plot px-px transition-colors duration-fast-02",
                      active === id && "bg-plot-band",
                    )}
                  >
                    <div
                      style={{ height: `${(bin.count / top) * 100}%`, ...drawnMotion }}
                      className="absolute inset-x-px bottom-0 flex flex-col-reverse gap-0.5 transition-[height] reduced-motion:transition-none"
                    >
                      {bin.count > 0 &&
                        Array.from({ length: chips }, (_, n) => (
                          <span
                            // biome-ignore lint/suspicious/noArrayIndexKey: chips are all alike
                            key={n}
                            style={{
                              backgroundColor: chartColor(colorOf(bin)),
                              ...(bars === "chips"
                                ? { animationDelay: `${n * 18}ms` }
                                : appear("bottom", i, bins.length)),
                              // The last one is only as tall as what is left.
                              flexGrow: n === chips - 1 ? bin.count / unit - n || 1 : 1,
                              flexBasis: 0,
                            }}
                            className={cn(
                              "min-h-0 rounded-drawing",
                              bars === "chips"
                                ? "animate-chip reduced-motion:animate-none"
                                : appears,
                            )}
                          />
                        ))}
                      {bin.count > 0 && (
                        <span className="absolute inset-x-0 bottom-full pb-0.5 text-center type-label-01 font-semibold text-plot-series-text tabular-nums">
                          {write(bin.count)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {compare.map((line) => (
                <span
                  key={line.label}
                  style={{ left: `${at(line.at)}%` }}
                  className="absolute -top-1 bottom-0 border-s-[1.5px] border-dashed border-plot-reference"
                >
                  <span
                    className={cn(
                      "absolute bottom-full type-label-01 whitespace-nowrap text-plot-reference-text",
                      at(line.at) > 80
                        ? "end-0"
                        : at(line.at) < 10
                          ? "start-0"
                          : "-translate-x-1/2",
                    )}
                  >
                    {line.label}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="relative h-5 font-condensed type-label-condensed-01 text-plot-tick tabular-nums"
          >
            {Array.from({ length: count + 1 }, (_, i) => i)
              .filter((i) => i % every === 0)
              .map((i) => (
                <span
                  key={i}
                  style={{ left: `${(i / count) * 100}%` }}
                  className={cn(
                    "absolute top-1 whitespace-nowrap",
                    i === count ? "-translate-x-full" : i > 0 && "-translate-x-1/2",
                  )}
                >
                  {tick(from + i * wide)}
                </span>
              ))}
          </div>
          {caption && (
            <span aria-hidden="true" className="text-end type-helper-01 text-plot-tick">
              {caption}
            </span>
          )}
        </div>
      )}
    </Drawing>
  );
}
