import { Warning } from "@phosphor-icons/react";
import { cn, Icon, RollingNumber } from "@vera-ui/react";
import {
  Drawing,
  type DrawnChartProps,
  drawnModel,
  drawnMotion,
  useDrawn,
  useWidth,
  writers,
} from "@vera-ui/react/chart-kit";
import { useWords, writeCount } from "@vera-ui/react/kit";
import type { ReactElement } from "react";
import { softArea } from "../lib/paint";
import { containerJourneyWords, shippingWords } from "../words";

/** The days over the plan, as an area. */
const OVER = softArea("var(--vera-meter-fill-warning)", 34);

export interface JourneyStep {
  /** In Title Case: "At Sea". */
  label: string;
  /** How many containers are there now. */
  count: number;
  /** How long one stays, in days. */
  days: number;
  /** How long it should take, in days. */
  planned?: number;
  /** Draws water behind it. */
  sea?: boolean;
}

export interface ContainerJourneyProps extends Omit<DrawnChartProps, "format"> {
  /** From the first gate to the return of the empty. */
  steps: readonly JourneyStep[];
  /** @default 220 */
  height?: number;
  onSelect?: (step: JourneyStep) => void;
}

/**
 * Where the containers are, and for how long. Each step is as wide as the days it takes and as
 * high as the containers in it, so a big block is a lot of equipment standing still.
 */
export function ContainerJourney({
  label,
  steps,
  height = 220,
  onSelect,
  className,
}: ContainerJourneyProps): ReactElement {
  const words = useWords("containerJourney", containerJourneyWords);
  const common = useWords("shipping", shippingWords);
  const [box, measured] = useWidth<HTMLDivElement>();
  const total = steps.reduce((sum, step) => sum + step.count, 0);
  const days = steps.reduce((sum, step) => sum + step.days, 0) || 1;
  const { model, scope, settings } = useDrawn((s) => {
    const { full } = writers({ decimals: 1 }, s);
    const slow = steps
      .map((step) => ({ step, over: step.planned === undefined ? 0 : step.days - step.planned }))
      .sort((a, b) => b.over - a.over)[0];
    return drawnModel(
      {
        label,
        xLabel: words.step,
        series: [
          { key: "count", name: common.containers },
          { key: "days", name: words.days },
          { key: "planned", name: words.plannedDays },
        ],
        rows: steps.map((step) => ({
          id: step.label,
          label: step.label,
          values: { count: step.count, days: step.days, planned: step.planned ?? null },
        })),
        takeaway: `${words.roundTrip(full(days).replace(/\.0$/, ""), total, writeCount(total, s.locale))}${
          slow && slow.over > 0
            ? ` ${words.takesLonger(slow.step.label, slow.over, full(slow.over).replace(/\.0$/, ""))}`
            : ""
        }`,
      },
      s,
    );
  });
  const { full } = writers({ decimals: 0 }, settings);
  const plain = (value: number) => writers({}, settings).full(value);
  const width = measured || 800;
  const top = Math.max(1, ...steps.map((step) => step.count));
  const across = steps.every((step) => (step.days / days) * width >= 44);
  const tall = scope.height ? scope.height - 90 : height;
  let gone = 0;
  const laid = steps.map((step) => {
    const from = gone;
    gone += step.days;
    const over = step.planned === undefined ? 0 : Math.max(0, step.days - step.planned);
    return { step, from, over };
  });

  return (
    <Drawing
      name={words.name}
      model={model}
      scope={scope}
      className={className}
      onSelect={
        onSelect &&
        ((id) => {
          const hit = steps.find((step) => step.label === id);
          if (hit) onSelect(hit);
        })
      }
      marks={laid.map(({ step, over }) => ({
        id: step.label,
        title: step.label,
        rows: [
          { key: "count", name: common.containers, value: full(step.count) },
          { key: "days", name: words.days, value: plain(step.days) },
          ...(step.planned === undefined
            ? []
            : [{ key: "planned", name: words.plannedDays, value: plain(step.planned) }]),
        ],
        footer:
          over > 0
            ? words.longer(over, plain(over))
            : words.shareOfAll(writers({}, settings).share(step.count / Math.max(1, total))),
      }))}
      footer={
        laid.some((each) => each.over > 0) && (
          <span className="flex items-center gap-1.5 type-helper-01 text-plot-note">
            <span
              style={across ? OVER : undefined}
              className={cn(
                "h-2.5 w-4 rounded-drawing",
                across ? "border-t-3" : "bg-meter-fill-warning",
              )}
            />
            {words.overThePlan}
          </span>
        )
      }
    >
      {(active) => (
        <div ref={box} aria-hidden="true">
          {across ? (
            <div className="flex">
              {laid.map(({ step, from, over }, i) => {
                const on = active === step.label;
                const share = (step.count / top) * 100;
                return (
                  <div
                    key={step.label}
                    data-mark={step.label}
                    style={{ width: `${(step.days / days) * 100}%`, ...drawnMotion }}
                    className="relative flex min-w-0 flex-col transition-[width] reduced-motion:transition-none"
                  >
                    <div
                      style={{ height: tall }}
                      className={cn(
                        "relative flex flex-col justify-end border-b border-plot-axis px-px",
                        step.sea && "bg-shipping-water",
                        on && "bg-plot-band",
                      )}
                    >
                      <span className="pb-1 text-center type-label-01 font-semibold text-plot-series-text">
                        <RollingNumber value={step.count} />
                      </span>
                      <span
                        style={{ height: `${share * 0.86}%`, ...drawnMotion }}
                        className="flex w-full overflow-hidden rounded-t-drawing transition-[height] reduced-motion:transition-none"
                      >
                        <span
                          style={softArea("var(--vera-color-chart-categorical-01)")}
                          className="h-full flex-1 border-t-3"
                        />
                        {over > 0 && (
                          <span
                            style={{ width: `${(over / step.days) * 100}%`, ...OVER }}
                            className="ms-px h-full border-t-3"
                          />
                        )}
                      </span>
                    </div>
                    <span className="relative h-5 font-condensed type-label-condensed-01 text-plot-tick tabular-nums">
                      <span className={cn("absolute top-1", i > 0 && "-translate-x-1/2")}>
                        {i === 0 ? words.firstDay : plain(from)}
                      </span>
                      {i === laid.length - 1 && (
                        <span className="absolute top-1 right-0">{plain(from + step.days)}</span>
                      )}
                    </span>
                    <span className="flex flex-col items-center px-0.5 pt-1 text-center">
                      <span className="type-label-01 break-words text-plot-series-text">
                        {step.label}
                      </span>
                      <span
                        className={cn(
                          "type-helper-01 whitespace-nowrap tabular-nums",
                          over > 0 ? "font-semibold text-meter-text-warning" : "text-plot-note",
                        )}
                      >
                        {words.dayCount(step.days, plain(step.days))}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col">
              {laid.map(({ step, over }) => (
                <div
                  key={step.label}
                  data-mark={step.label}
                  className={cn(
                    "flex flex-col gap-1.5 border-t border-plot-grid py-2.5 first:border-t-0",
                    active === step.label && "bg-plot-band",
                  )}
                >
                  <span className="flex items-baseline justify-between gap-3 type-body-compact-01 text-plot-series-text">
                    <span>{step.label}</span>
                    <span className="font-semibold tabular-nums">{full(step.count)}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span
                      style={{
                        width: `${(step.days / Math.max(...steps.map((each) => each.days))) * 70}%`,
                      }}
                      className="flex h-3 min-w-1 overflow-hidden rounded-drawing"
                    >
                      <span className="h-full flex-1 bg-chart-categorical-01" />
                      {over > 0 && (
                        <span
                          style={{ width: `${(over / step.days) * 100}%` }}
                          className="h-full bg-meter-fill-warning"
                        />
                      )}
                    </span>
                    <span
                      className={cn(
                        "flex items-center gap-1 type-helper-01 whitespace-nowrap tabular-nums",
                        over > 0 ? "font-semibold text-meter-text-warning" : "text-plot-note",
                      )}
                    >
                      {over > 0 && <Icon icon={Warning} size={12} weight="fill" />}
                      {words.dayCount(step.days, plain(step.days))}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Drawing>
  );
}
