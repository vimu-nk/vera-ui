import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { readValues } from "./axis";
import { chartWords, waterfallChartWords } from "./chart.words";
import type { ChartColor } from "./colors";
import { chartColor } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import {
  ChipBar,
  Field,
  type FieldDirection,
  FieldValue,
  fieldChip,
  Hit,
  roundScale,
  useDirection,
} from "./field";
import { drawnModel } from "./model";
import { writers } from "./words";

export interface WaterfallStep {
  /** In Title Case: "Overtime". */
  label: string;
  /** How much it adds, or takes away when below zero. Leave it out for a total. */
  value?: number;
  /**
   * A bar that stands on zero: where things start, or the sum so far. Given a `value`, that is the
   * amount; without one, Vera adds up the steps before it.
   */
  total?: boolean;
}

export interface WaterfallChartProps extends DrawnChartProps {
  /** In order. Usually a total first and last, with what changed in between. */
  steps: readonly WaterfallStep[];
  /** @default "auto" */
  direction?: FieldDirection;
  /** @default "solid" */
  bars?: "chips" | "solid";
  /** Of the columns. @default 280 */
  height?: number;
  onSelect?: (step: WaterfallStep) => void;
}

const COLORS = { total: "other", up: 1, down: 2 } as const satisfies Record<string, ChartColor>;

/** How a total got from one amount to another, one step at a time: gross pay to net pay. */
export function WaterfallChart({
  label,
  steps,
  format = {},
  direction = "auto",
  bars = "solid",
  height = 280,
  onSelect,
  className,
}: WaterfallChartProps): ReactElement {
  const words = useWords("waterfallChart", waterfallChartWords);
  const shared = useWords("chart", chartWords);
  let sum = 0;
  const parts = steps.map((step, i) => {
    const total = step.total ?? step.value === undefined;
    const from = total ? 0 : sum;
    sum = total ? (step.value ?? sum) : sum + (step.value ?? 0);
    const amount = total ? sum : (step.value ?? 0);
    return {
      id: String(i),
      step,
      from,
      to: sum,
      amount,
      kind: total ? ("total" as const) : amount < 0 ? ("down" as const) : ("up" as const),
    };
  });
  const { model, scope, settings } = useDrawn((s) => {
    const { short } = writers(format, s);
    const moves = parts.filter((part) => part.kind !== "total");
    const first = parts[0];
    const last = parts.at(-1);
    const biggest = moves.reduce<(typeof parts)[number] | undefined>(
      (a, b) => (!a || Math.abs(b.amount) > Math.abs(a.amount) ? b : a),
      undefined,
    );
    return drawnModel(
      {
        label,
        xLabel: words.step,
        series: [
          { key: "change", name: words.change, write: (v) => writers(format, s).signed(v) },
          { key: "after", name: words.after },
        ],
        rows: parts.map((part) => ({
          id: part.id,
          label: part.step.label,
          values: { change: part.kind === "total" ? null : part.amount, after: part.to },
        })),
        format,
        takeaway:
          first && last && biggest
            ? `${words.fromTo(short(first.to), short(last.to))} ${(biggest.amount < 0
                ? words.mostTaken
                : words.mostAdded)(biggest.step.label, short(Math.abs(biggest.amount)))}`
            : null,
      },
      s,
    );
  });
  const { full, signed } = writers(format, settings);
  const ends = parts.flatMap((part) => [part.from, part.to]);
  const { tick, caption } = readValues(ends, format, settings);
  const unit = fieldChip(ends);
  const { domain, ticks } = roundScale(ends, 5, bars === "chips" ? unit : undefined);
  const slots = parts.map((part) => ({ id: part.id, label: part.step.label }));
  const { box, rows } = useDirection(direction, slots);
  const written = (part: (typeof parts)[number]) =>
    part.kind === "total"
      ? tick(part.to)
      : `${part.amount < 0 ? "−" : "+"}${tick(Math.abs(part.amount))}`;

  return (
    <div ref={box} className={cn("min-w-0", className)}>
      <Drawing
        model={model}
        scope={scope}
        onSelect={onSelect && ((id) => onSelect(steps[Number(id)] as WaterfallStep))}
        marks={parts.map((part) => ({
          id: part.id,
          title: part.step.label,
          rows: [
            ...(part.kind === "total"
              ? []
              : [
                  {
                    key: "change",
                    name: part.kind === "down" ? words.takesAway : words.adds,
                    value: signed(part.amount),
                    color: COLORS[part.kind],
                  },
                ]),
            {
              key: "after",
              name: part.kind === "total" ? shared.total : words.after,
              value: full(part.to),
              color: part.kind === "total" ? COLORS.total : undefined,
            },
          ],
        }))}
      >
        {(active) => (
          <Field
            slots={slots}
            rows={rows}
            // Room at the end for the number after the longest bar.
            domain={rows ? [domain[0], domain[1] + (domain[1] - domain[0]) * 0.12] : domain}
            ticks={ticks}
            tick={tick}
            height={scope.height ?? height}
            hideAxis
            caption={bars === "chips" ? shared.oneChip(tick(unit), caption) : caption}
          >
            {(_, place, i) => {
              const part = parts[i] as (typeof parts)[number];
              const down = part.to < part.from;
              return (
                <>
                  <Hit id={part.id} active={active} />
                  <ChipBar
                    place={place}
                    from={part.from}
                    to={part.to}
                    unit={unit}
                    solid={bars === "solid"}
                    turn={[i, parts.length]}
                    size="lg"
                    color={chartColor(COLORS[part.kind])}
                  />
                  {/* Carries the sum over to the next step. */}
                  {i < parts.length - 1 && (
                    <span
                      aria-hidden="true"
                      style={{
                        ...place.point(part.to),
                        ...drawnMotion,
                        // From the edge of this bar to the edge of the next: bars are 24 or 48 wide.
                        ...(rows
                          ? { top: "calc(50% + 12px)", height: "calc(100% - 24px)" }
                          : {
                              left: "calc(50% + min(38%, 24px))",
                              width: "calc(100% - min(76%, 48px))",
                            }),
                      }}
                      className={cn(
                        "pointer-events-none absolute bg-drawing-join transition-[left,bottom] reduced-motion:transition-none",
                        rows ? "w-px" : "h-px",
                      )}
                    />
                  )}
                  <FieldValue
                    place={place}
                    at={rows ? Math.max(part.from, part.to) : down ? part.from : part.to}
                  >
                    {written(part)}
                  </FieldValue>
                </>
              );
            }}
          </Field>
        )}
      </Drawing>
    </div>
  );
}
