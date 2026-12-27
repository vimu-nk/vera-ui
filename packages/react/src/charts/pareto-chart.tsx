import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { appears } from "./appear";
import { readValues } from "./axis";
import { chartWords, paretoChartWords } from "./chart.words";
import { chartColor } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { ChipBar, Field, FieldValue, fieldChip, Hit, roundScale } from "./field";
import { drawnModel } from "./model";
import { writers } from "./words";

export interface ParetoChartProps extends DrawnChartProps {
  /** The causes, in any order. Vera sorts them. */
  items: readonly { label: string; value: number }[];
  /** The share that the few big ones have to reach. @default 0.8 */
  goal?: number;
  /** What an item is: ["reason", "reasons"]. @default ["cause", "causes"] */
  noun?: readonly [one: string, many: string];
  /** @default "solid" */
  bars?: "chips" | "solid";
  /** Of the bars. @default 200 */
  height?: number;
  onSelect?: (label: string) => void;
}

const LINE = 84;

/**
 * Causes from the largest to the smallest, with the running share in a strip of its own above
 * them, so there is never a second scale to read. The few that make up most of it keep their
 * color.
 */
export function ParetoChart({
  label,
  items,
  goal = 0.8,
  noun: givenNoun,
  bars = "solid",
  format = {},
  height = 200,
  onSelect,
  className,
}: ParetoChartProps): ReactElement {
  const words = useWords("paretoChart", paretoChartWords);
  const shared = useWords("chart", chartWords);
  const noun = givenNoun ?? ([words.cause, words.causes] as const);
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  let running = 0;
  const parts = [...items]
    .sort((a, b) => b.value - a.value)
    .map((item) => {
      // The one that crosses the goal still counts among the few.
      const few = running / total < goal - 1e-9;
      running += item.value;
      return { ...item, few, share: item.value / total, running: running / total };
    });
  const few = parts.filter((part) => part.few);
  const { model, scope, settings } = useDrawn((s) => {
    const { share } = writers(format, s);
    return drawnModel(
      {
        label,
        xLabel: noun[0].charAt(0).toUpperCase() + noun[0].slice(1),
        series: [
          { key: "value", name: shared.amount },
          { key: "share", name: shared.share, write: (v) => share(v) },
          { key: "running", name: words.runningShare, write: (v) => share(v) },
        ],
        rows: parts.map((part) => ({
          id: part.label,
          label: part.label,
          values: { value: part.value, share: part.share, running: part.running },
        })),
        format,
        takeaway:
          few.length > 0
            ? words.few(
                few.length,
                parts.length,
                noun[1],
                share(few.at(-1)?.running ?? 0),
                few.map((part) => part.label),
              )
            : null,
      },
      s,
    );
  });
  const { full, share } = writers(format, settings);
  const values = parts.map((part) => part.value);
  const { tick, caption } = readValues(values, format, settings);
  const unit = fieldChip(values);
  const { domain, ticks } = roundScale(values, 4, bars === "chips" ? unit : undefined);
  const [box, measured] = useWidth<HTMLDivElement>();
  const rows = (measured || 640) / Math.max(1, parts.length) < 62;
  const spots = parts.map((part, i) => ({
    x: ((i + 0.5) / parts.length) * 100,
    y: (1 - part.running) * 100,
  }));
  const says = bars === "chips" ? shared.oneChip(tick(unit), caption) : caption;
  const paint = (part: (typeof parts)[number]) => chartColor(part.few ? 1 : "other");

  return (
    <div ref={box} className={cn("min-w-0", className)}>
      <Drawing
        model={model}
        scope={scope}
        onSelect={onSelect}
        marks={parts.map((part) => ({
          id: part.label,
          title: part.label,
          rows: [
            {
              key: "value",
              name: shared.amount,
              value: `${full(part.value)} (${share(part.share)})`,
              color: part.few ? 1 : "other",
            },
            { key: "running", name: words.runningShare, value: share(part.running) },
          ],
        }))}
      >
        {(active) =>
          rows ? (
            <Field
              rows
              slots={parts.map((part) => ({
                id: part.label,
                label: part.label,
                note: words.soFar(share(part.running)),
              }))}
              slotSize={44}
              domain={[domain[0], domain[1] * 1.18]}
              ticks={ticks}
              tick={tick}
              hideAxis
              caption={says}
            >
              {(slot, place, i) => {
                const part = parts[i] as (typeof parts)[number];
                return (
                  <>
                    <Hit id={slot.id} active={active} />
                    <ChipBar
                      place={place}
                      from={0}
                      to={part.value}
                      unit={unit}
                      solid={bars === "solid"}
                      turn={[i, parts.length]}
                      color={paint(part)}
                    />
                    <FieldValue place={place} at={part.value}>
                      {tick(part.value)}
                    </FieldValue>
                    {/* A cut where the few end. */}
                    {i === few.length - 1 && i < parts.length - 1 && (
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 border-b-[1.5px] border-dashed border-plot-reference" />
                    )}
                  </>
                );
              }}
            </Field>
          ) : (
            <div className="flex flex-col gap-3">
              <div aria-hidden="true" className="flex flex-col gap-1">
                <span className="type-helper-01 text-plot-tick">{words.runningShare}</span>
                <div className="relative" style={{ height: LINE }}>
                  <span
                    style={{ top: `${(1 - goal) * 100}%` }}
                    className="absolute inset-x-0 border-t-[1.5px] border-dashed border-plot-reference"
                  >
                    <span className="absolute start-0 bottom-0.5 type-label-01 text-plot-reference-text">
                      {share(goal)}
                    </span>
                  </span>
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className={cn("absolute inset-0 size-full overflow-visible", appears)}
                  >
                    <polyline
                      points={spots.map((spot) => `${spot.x},${spot.y}`).join(" ")}
                      className="fill-none stroke-plot-tick"
                      strokeWidth={2}
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                  {parts.map((part, i) => (
                    <span
                      key={part.label}
                      style={{
                        left: `${spots[i]?.x}%`,
                        top: `${spots[i]?.y}%`,
                        borderColor: paint(part),
                        ...drawnMotion,
                      }}
                      className={cn(
                        "absolute flex h-[18px] -translate-x-1/2 -translate-y-1/2 items-center rounded-[3px] border-[1.5px] bg-(--vera-plot-surface) px-1",
                        "type-label-01 font-semibold text-plot-series-text tabular-nums transition-[top] reduced-motion:transition-none",
                        active && active !== part.label && "opacity-45",
                      )}
                    >
                      {share(part.running)}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span aria-hidden="true" className="type-helper-01 text-plot-tick">
                  {says}
                </span>
                <div
                  className="relative mt-4 flex"
                  style={{ height: scope.height ? scope.height - LINE - 90 : height }}
                >
                  <span className="absolute inset-x-0 bottom-0 h-px bg-plot-axis" />
                  {parts.map((part, i) => {
                    const place = {
                      rows: false,
                      at: (v: number) => ((v - domain[0]) / (domain[1] - domain[0])) * 100,
                      span: (a: number, b: number) => ({
                        bottom: `${(a / domain[1]) * 100}%`,
                        height: `${((b - a) / domain[1]) * 100}%`,
                        ...drawnMotion,
                      }),
                      point: (v: number) => ({
                        bottom: `${(v / domain[1]) * 100}%`,
                        ...drawnMotion,
                      }),
                    };
                    return (
                      <div key={part.label} className="relative min-w-0 flex-1">
                        <Hit id={part.label} active={active} />
                        <ChipBar
                          place={place}
                          from={0}
                          to={part.value}
                          unit={unit}
                          size="lg"
                          solid={bars === "solid"}
                          turn={[i, parts.length]}
                          color={paint(part)}
                        />
                        <FieldValue place={place} at={part.value}>
                          {tick(part.value)}
                        </FieldValue>
                        {i === few.length - 1 && i < parts.length - 1 && (
                          <span
                            className={cn(
                              "pointer-events-none absolute -end-px -top-5 bottom-0 border-e-[1.5px] border-dashed border-plot-reference",
                            )}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex pt-0.5">
                  {parts.map((part) => (
                    <span
                      key={part.label}
                      {...hint(part.label, { whenCut: true })}
                      className="line-clamp-2 min-w-0 flex-1 px-0.5 text-center type-helper-01 break-words text-plot-tick"
                    >
                      {part.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )
        }
      </Drawing>
    </div>
  );
}
