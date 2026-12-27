import { ArrowDown } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { appear, appears } from "./appear";
import { chartWords, funnelChartWords } from "./chart.words";
import { niceUnit } from "./chips";
import { type ChartColor, chartColor } from "./colors";
import { Drawing, type DrawnChartProps, drawnMotion, useDrawn } from "./drawing";
import { drawnModel } from "./model";
import { writers } from "./words";

export interface FunnelStage {
  /** In Title Case: "Interviewed". */
  label: string;
  /** How many got this far. */
  value: number;
}

export interface FunnelChartProps extends DrawnChartProps {
  /** From the widest to the narrowest. */
  stages: readonly FunnelStage[];
  /** @default 1 */
  color?: ChartColor;
  /** @default "solid" */
  bars?: "chips" | "solid";
  onSelect?: (stage: FunnelStage) => void;
}

/**
 * How many remain after each stage. The chips that were lost stay behind as empty ones, so the
 * drop is something to see and not to work out.
 */
export function FunnelChart({
  label,
  stages,
  color = 1,
  bars = "solid",
  format = {},
  onSelect,
  className,
}: FunnelChartProps): ReactElement {
  const words = useWords("funnelChart", funnelChartWords);
  const shared = useWords("chart", chartWords);
  const first = stages[0]?.value || 1;
  const steps = stages.map((stage, i) => {
    const before = stages[i - 1]?.value ?? stage.value;
    return { stage, before, kept: before ? stage.value / before : 0, lost: before - stage.value };
  });
  const worst = steps
    .slice(1)
    .reduce<(typeof steps)[number] | undefined>(
      (a, b) => (!a || b.kept < a.kept ? b : a),
      undefined,
    );
  const { model, scope, settings } = useDrawn((s) => {
    const { share } = writers(format, s);
    const last = stages.at(-1);
    return drawnModel(
      {
        label,
        xLabel: words.stage,
        series: [
          { key: "value", name: words.reached },
          { key: "kept", name: words.ofStageBefore, write: (v) => share(v) },
          { key: "all", name: words.ofFirst, write: (v) => share(v) },
        ],
        rows: steps.map((step, i) => ({
          id: step.stage.label,
          label: step.stage.label,
          values: {
            value: step.stage.value,
            kept: i === 0 ? null : step.kept,
            all: step.stage.value / first,
          },
        })),
        format,
        takeaway:
          last && worst && stages.length > 1
            ? `${words.getThrough(share(last.value / first), stages[0]?.label ?? "", last.label)} ${words.mostLost(worst.stage.label, share(worst.kept))}`
            : null,
      },
      s,
    );
  });
  const { full, share } = writers(format, settings);
  const unit = niceUnit(first / 24);
  const chips = Math.ceil(first / unit - 1e-9);
  const mask = bars === "chips" ? { "--vera-chip": `calc(100% / ${chips})` } : undefined;
  const wide = (value: number) => `${Math.min(100, (value / (chips * unit)) * 100)}%`;

  return (
    <Drawing
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect && ((id) => onSelect(stages.find((each) => each.label === id) as FunnelStage))
      }
      marks={steps.map((step, i) => ({
        id: step.stage.label,
        title: step.stage.label,
        rows: [
          { key: "value", name: words.reached, value: full(step.stage.value), color },
          ...(i === 0
            ? []
            : [
                { key: "lost", name: words.droppedOut, value: full(step.lost) },
                { key: "all", name: words.ofFirstStage, value: share(step.stage.value / first) },
              ]),
        ],
      }))}
    >
      {(active) => (
        <div aria-hidden="true" className="flex flex-col">
          {bars === "chips" && (
            <span className="pb-2 type-helper-01 text-plot-tick">{shared.oneChip(full(unit))}</span>
          )}
          {steps.map((step, i) => (
            <div key={step.stage.label} className="flex flex-col">
              {i > 0 && (
                <span
                  className={cn(
                    "flex items-center gap-1.5 py-1.5 ps-2 type-helper-01 text-plot-note",
                    step === worst && "font-medium text-countdown-text-warning",
                  )}
                >
                  <Icon icon={ArrowDown} size={12} />
                  <span className="tabular-nums">
                    {words.goOn(share(step.kept), full(step.lost))}
                    {step === worst && ` · ${words.biggestDrop}`}
                  </span>
                </span>
              )}
              <div
                data-mark={step.stage.label}
                className={cn(
                  "rounded-plot px-2 py-1.5 transition-colors duration-fast-02",
                  active === step.stage.label && "bg-plot-band",
                )}
              >
                <div className="flex items-baseline justify-between gap-3 pb-1 type-label-01">
                  <span className="min-w-0 truncate text-plot-series-text">{step.stage.label}</span>
                  <span className="flex gap-2 whitespace-nowrap tabular-nums">
                    <span className="font-semibold text-plot-series-text">
                      {full(step.stage.value)}
                    </span>
                    <span className="w-9 text-end text-plot-note">
                      {share(step.stage.value / first)}
                    </span>
                  </span>
                </div>
                <div
                  style={mask as never}
                  className={cn("relative h-6", bars === "chips" && "chips-upright")}
                >
                  <span
                    style={{
                      width: wide(step.before),
                      ...drawnMotion,
                      ...appear("left", i, steps.length),
                    }}
                    className={cn(
                      "absolute inset-y-0 start-0 bg-drawing-lost transition-[width] reduced-motion:transition-none",
                      appears,
                    )}
                  />
                  <span
                    style={{
                      width: wide(step.stage.value),
                      backgroundColor: chartColor(color),
                      ...drawnMotion,
                      ...appear("left", i, steps.length),
                    }}
                    className={cn(
                      "absolute inset-y-0 start-0 transition-[width] reduced-motion:transition-none",
                      appears,
                    )}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Drawing>
  );
}
