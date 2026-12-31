import { cn } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  drawnModel,
  StepKey,
  stepFill,
  stepScale,
  stepText,
  useDrawn,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords, writeCount } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { shippingWords, yardBlockWords } from "../words";

export interface YardBlockProps extends Omit<DrawnChartProps, "format"> {
  /** How many containers stand on each spot: a list for every bay, with a number for every row. */
  stacks: readonly (readonly number[])[];
  /** How high the cranes can stack. */
  tiers: number;
  /** The names of the bays. @default 01, 03, 05 … */
  bays?: readonly string[];
  onSelect?: (place: { bay: string; row: number }) => void;
}

/** One yard block from above, with how high each spot is stacked, and a cut through one bay. */
export function YardBlock({
  label,
  stacks,
  tiers,
  bays,
  onSelect,
  className,
}: YardBlockProps): ReactElement {
  const words = useWords("yardBlock", yardBlockWords);
  const common = useWords("shipping", shippingWords);
  const [box, measured] = useWidth<HTMLDivElement>();
  const nameOf = (b: number) => bays?.[b] ?? String(b * 2 + 1).padStart(2, "0");
  const rows = Math.max(1, ...stacks.map((bay) => bay.length));
  const all = stacks.flat();
  const total = all.reduce((sum, high) => sum + high, 0);
  const room = stacks.length * rows * tiers;
  const { model, scope } = useDrawn((s) => {
    const { share } = writers({}, s);
    const full = all.filter((high) => high >= tiers).length;
    return drawnModel(
      {
        label,
        xLabel: words.bay,
        series: Array.from({ length: rows }, (_, r) => ({
          key: String(r),
          name: words.row(r + 1),
        })),
        rows: stacks.map((bay, b) => ({
          id: nameOf(b),
          label: common.bay(nameOf(b)),
          values: Object.fromEntries(bay.map((high, r) => [String(r), high])),
        })),
        takeaway: `${words.full(share(room ? total / room : 0), total, writeCount(total, s.locale))} ${words.fullStacks(full, writeCount(full, s.locale), tiers)}`,
      },
      s,
    );
  });
  const width = measured || 640;
  const side = width >= 620;
  const cut = Math.min(26, 150 / rows);
  const cell = Math.min(34, ((side ? width - cut * rows - 74 : width) - 26) / stacks.length);
  const deep = Math.max(16, Math.min(28, cell));
  const scale = stepScale([0, tiers]);
  const every = Math.max(1, Math.ceil(18 / cell));

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect &&
        ((id) => {
          const [b, r] = id.split("-").map(Number) as [number, number];
          onSelect({ bay: nameOf(b), row: r + 1 });
        })
      }
      marks={stacks.flatMap((bay, b) =>
        bay.map((high, r) => ({
          id: `${b}-${r}`,
          title: words.place(nameOf(b), r + 1),
          rows: [
            {
              key: "high",
              name: words.stacked,
              value: high === 0 ? words.empty : common.of(String(high), String(tiers)),
            },
          ],
        })),
      )}
      footer={<StepKey scale={scale} tick={String} caption={words.containersHigh} />}
    >
      {(active) => {
        const [b, r] = (active?.split("-").map(Number) ?? [fullest(stacks), -1]) as [
          number,
          number,
        ];
        const bay = stacks[b] ?? [];
        return (
          <div
            ref={box}
            aria-hidden="true"
            className={cn("flex gap-x-8 gap-y-5", side ? "items-end" : "flex-col")}
          >
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex ps-[26px] font-condensed type-label-condensed-01 text-plot-tick tabular-nums">
                {stacks.map((_, i) => (
                  <span
                    key={nameOf(i)}
                    style={{ width: cell }}
                    className={cn("text-center", i === b && "font-semibold text-plot-series-text")}
                  >
                    {i === b || (i % every === 0 && Math.abs(i - b) >= every) ? nameOf(i) : ""}
                  </span>
                ))}
              </div>
              {Array.from({ length: rows }, (_, row) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: rows are known by their number
                <div key={row} className="flex items-center">
                  <span className="w-[26px] font-condensed type-label-condensed-01 text-plot-tick tabular-nums">
                    {row + 1}
                  </span>
                  {stacks.map((each, i) => {
                    const high = each[row] ?? 0;
                    const id = `${i}-${row}`;
                    return (
                      <span
                        key={id}
                        data-mark={id}
                        style={{ width: cell, height: deep }}
                        className="flex p-px"
                      >
                        <span
                          style={
                            high > 0
                              ? {
                                  backgroundColor: stepFill(scale, high),
                                  color: stepText(scale, high),
                                }
                              : undefined
                          }
                          className={cn(
                            "flex flex-1 items-center justify-center rounded-drawing font-condensed type-label-condensed-01 tabular-nums",
                            high === 0 && "border border-shipping-slot-line bg-shipping-slot",
                            active === id &&
                              "z-1 outline-2 outline-offset-1 outline-drawing-active",
                          )}
                        >
                          {cell >= 15 && high > 0 && high}
                        </span>
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex shrink-0 flex-col gap-1">
              <span className="type-label-01 text-plot-series-text">
                {words.fromTheSide(nameOf(b))}
              </span>
              <div className="flex items-end border-b-2 border-shipping-hatch">
                {Array.from({ length: rows }, (_, row) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: rows are known by their number
                  <span key={row} className="flex flex-col-reverse" style={{ width: cut }}>
                    {Array.from({ length: tiers }, (_, tier) => {
                      const here = tier < (bay[row] ?? 0);
                      return (
                        <span
                          // biome-ignore lint/suspicious/noArrayIndexKey: tiers are known by their number
                          key={tier}
                          style={{ height: cut * 0.72 }}
                          className="flex p-px"
                        >
                          <span
                            className={cn(
                              "flex-1 rounded-drawing transition-colors duration-fast-02",
                              here
                                ? cn(
                                    "container-ribs text-white",
                                    row === r
                                      ? "bg-drawing-pin-background"
                                      : "bg-chart-categorical-01",
                                  )
                                : "border border-dashed border-shipping-slot-line",
                            )}
                          />
                        </span>
                      );
                    })}
                  </span>
                ))}
              </div>
              <div className="flex font-condensed type-label-condensed-01 text-plot-tick tabular-nums">
                {Array.from({ length: rows }, (_, row) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: rows are known by their number
                  <span key={row} style={{ width: cut }} className="text-center">
                    {row + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      }}
    </Drawing>
  );
}

/** The bay with the most in it, shown until people point at another. */
const fullest = (stacks: readonly (readonly number[])[]) => {
  const sums = stacks.map((bay) => bay.reduce((sum, high) => sum + high, 0));
  return Math.max(0, sums.indexOf(Math.max(...sums)));
};
