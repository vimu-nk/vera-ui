import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { niceUnit } from "./chips";

export interface StepScale {
  /** The edges of the steps, one more than there are steps. */
  edges: readonly number[];
  /** The place of a value on Vera's scale of seven, for its color and the words on it. */
  step: (value: number) => number;
  kind: "sequential" | "diverging";
}

/**
 * Cuts a set of values into a few round steps. A handful of clear colors can be matched to the
 * key; a smooth blend cannot.
 */
export function stepScale(
  values: readonly number[],
  kind: "sequential" | "diverging" = "sequential",
  middle = 0,
): StepScale {
  const known = values.length > 0 ? values : [0, 1];
  if (kind === "diverging") {
    const far = Math.max(...known.map((value) => Math.abs(value - middle))) || 1;
    // Three steps each way and one around the middle, which is half a step to either side.
    const unit = niceUnit(far / 3.5);
    const edges = [-3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5].map((n) =>
      Number((middle + n * unit).toPrecision(12)),
    );
    return {
      kind,
      edges,
      step: (value) => Math.max(1, Math.min(7, Math.round((value - middle) / unit) + 4)),
    };
  }
  const low = Math.min(...known);
  const high = Math.max(...known);
  const from = low >= 0 && low < (high - low) * 0.5 ? 0 : low;
  let unit = niceUnit((high - from || Math.abs(high) || 1) / 6);
  let start = Math.floor(from / unit + 1e-9) * unit;
  if (high >= start + unit * 7) {
    unit = niceUnit(unit * 1.01);
    start = Math.floor(from / unit + 1e-9) * unit;
  }
  const count = Math.max(2, Math.min(7, Math.floor((high - start) / unit + 1e-9) + 1));
  // The last step takes the highest value in, unless that value starts a step of its own.
  const steps = high === start + (count - 1) * unit && count > 2 ? count - 1 : count;
  return {
    kind,
    edges: Array.from({ length: steps + 1 }, (_, i) => Number((start + i * unit).toPrecision(12))),
    step: (value) => {
      const at = Math.max(0, Math.min(steps - 1, Math.floor((value - start) / unit + 1e-9)));
      return Math.round((at / Math.max(1, steps - 1)) * 6) + 1;
    },
  };
}

export const stepFill = (scale: StepScale, value: number) =>
  `var(--vera-color-chart-${scale.kind}-0${scale.step(value)})`;
export const stepText = (scale: StepScale, value: number) =>
  `var(--vera-color-chart-${scale.kind}-text-0${scale.step(value)})`;

/** The steps as chips, with their edges underneath. The one under the pointer stands up. */
export function StepKey({
  scale,
  tick,
  caption,
  active,
  empty,
}: {
  scale: StepScale;
  tick: (value: number) => string;
  caption?: string;
  active?: number | null;
  /** Says that some places have no data. */
  empty?: string;
}): ReactElement {
  const steps = scale.edges.slice(0, -1);
  const here = active === null || active === undefined ? null : scale.step(active);
  const middle = (i: number) => ((scale.edges[i] as number) + (scale.edges[i + 1] as number)) / 2;
  return (
    <div
      aria-hidden="true"
      className="flex flex-wrap items-start gap-x-3 gap-y-1 type-helper-01 text-plot-tick"
    >
      {caption && <span>{caption}</span>}
      <div className="flex">
        {steps.map((edge, i) => (
          <span key={edge} className="flex w-9 flex-col gap-1">
            <span className="flex h-3 items-end pe-0.5">
              <span
                style={{ backgroundColor: stepFill(scale, middle(i)) }}
                className={cn(
                  "w-full rounded-drawing transition-[height] duration-fast-02 reduced-motion:transition-none",
                  here === scale.step(middle(i)) ? "h-3" : "h-2",
                )}
              />
            </span>
            <span className="font-condensed whitespace-nowrap tabular-nums">
              {/* The words sit under the edge between two chips. */}
              <span className={cn("inline-block", i > 0 && "-translate-x-1/2")}>{tick(edge)}</span>
            </span>
          </span>
        ))}
        <span className="flex flex-col gap-1">
          <span className="h-3" />
          <span className="-translate-x-1/2 font-condensed whitespace-nowrap tabular-nums">
            {tick(scale.edges.at(-1) as number)}
          </span>
        </span>
      </div>
      {empty && (
        <span className="flex h-3 items-center gap-1.5">
          <span className="h-2 w-4 rounded-drawing border border-dashed border-drawing-join" />
          {empty}
        </span>
      )}
    </div>
  );
}
