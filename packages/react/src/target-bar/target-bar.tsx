import { CheckCircle, WarningOctagon } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWords, withNode } from "../lib/use-words";
import { targetBarWords } from "./words";

export interface TargetBarProps {
  /** What it measures, in Title Case: "Sales This Quarter". */
  label: string;
  /** Where it is now. */
  value: number;
  /** Where it should be, or the most it may be. */
  target: number;
  /**
   * `reach` is a goal, such as sales: passing it is good. `limit` is a ceiling, such as a
   * budget: passing it is bad. @default "reach"
   */
  goal?: "reach" | "limit";
  /** Where it should be by today, for a target with an end date. Drawn as a hollow mark. */
  expected?: number;
  /** The end of the bar. @default a little past the higher of the value and the target */
  max?: number;
  /** How to write the amounts: `{ type: "currency", compact: true }`. */
  format?: FormatValueOptions;
  /** @default "Target", or "Limit" */
  targetLabel?: string;
  /** @default "Expected by Today" */
  expectedLabel?: string;
  /** Replaces the line underneath. */
  description?: ReactNode;
  hideLabel?: boolean;
  className?: string;
}

/**
 * One value against its target, in a thin bar with a mark. The words underneath say how far there
 * is to go, so nobody has to judge it by eye. Also known as a bullet chart.
 */
export function TargetBar({
  label,
  value,
  target,
  goal = "reach",
  expected,
  max,
  format,
  targetLabel: givenTarget,
  expectedLabel: givenExpected,
  description,
  hideLabel = false,
  className,
}: TargetBarProps): ReactElement {
  const words = useWords("targetBar", targetBarWords);
  const targetLabel = givenTarget ?? (goal === "reach" ? words.target : words.limit);
  const expectedLabel = givenExpected ?? words.expected;
  const settings = useFormat();
  const write = (amount: number) => formatValue(amount, format, settings);
  const end = max ?? (Math.max(value, target, expected ?? 0) * 1.08 || 1);
  const at = (amount: number) => `${Math.max(0, Math.min(1, amount / end)) * 100}%`;
  const over = value > target;
  const met = value >= target;
  const behind =
    expected !== undefined && !met && (goal === "reach" ? value < expected : value > expected);
  const tone =
    goal === "reach"
      ? met
        ? "success"
        : behind
          ? "warning"
          : "neutral"
      : over
        ? "danger"
        : behind
          ? "warning"
          : "neutral";
  const gap = Math.abs(target - value);
  const says =
    goal === "reach"
      ? met
        ? gap === 0
          ? words.reached
          : words.past(write(gap))
        : words.toGo(write(gap))
      : over
        ? words.over(write(gap))
        : words.left(write(gap));
  const pace = behind ? (goal === "reach" ? words.behind : words.ahead) : null;
  const share = target
    ? formatValue(value / target, { type: "percent", decimals: 0 }, settings)
    : null;
  const spoken = [
    words.of(write(value), write(target)),
    says,
    expected !== undefined && `${expectedLabel} ${write(expected)}`,
    pace,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <div data-tone={tone} className={cn("flex w-full flex-col gap-1.5", className)}>
      {!hideLabel && (
        <div
          aria-hidden="true"
          className="flex flex-wrap items-baseline justify-between gap-x-3 type-label-01"
        >
          <span className="min-w-0 text-meter-label">{label}</span>
          <span className="whitespace-nowrap tabular-nums text-meter-value">
            {withNode(
              (slot) => words.of(slot, write(target)),
              <span className="font-semibold text-meter-label">{write(value)}</span>,
            )}
          </span>
        </div>
      )}
      {/* biome-ignore lint/a11y/useSemanticElements: the native meter cannot draw a target */}
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={end}
        aria-valuenow={Math.max(0, Math.min(end, value))}
        aria-valuetext={spoken}
        className="relative h-4"
      >
        <div className="absolute inset-x-0 top-1 h-2 overflow-hidden rounded-meter bg-meter-track">
          <div
            style={{ width: at(value) }}
            className={cn(
              "h-full rounded-meter transition-[width,background-color] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
              tone === "success" && "bg-meter-fill-success",
              tone === "warning" && "bg-meter-fill-warning",
              tone === "danger" && "bg-meter-fill-danger",
              tone === "neutral" && "bg-meter-fill",
            )}
          />
        </div>
        {expected !== undefined && (
          <span
            {...hint(`${expectedLabel}: ${write(expected)}`)}
            style={{ left: at(expected) }}
            className="absolute top-0.5 h-3 w-1.5 -translate-x-1/2 before:absolute before:-inset-2.5 rounded-[2px] border-[1.5px] border-meter-target bg-meter-target-halo"
          />
        )}
        <span
          {...hint(`${targetLabel}: ${write(target)}`)}
          style={{ left: at(target) }}
          className="absolute top-0 h-4 w-[3px] -translate-x-1/2 before:absolute before:-inset-2.5 rounded-[1px] bg-meter-target outline-2 outline-meter-target-halo"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 type-helper-01 tabular-nums text-meter-helper">
        {description ?? (
          <span aria-hidden="true" className="flex items-center gap-1">
            {tone === "success" && (
              <Icon
                icon={CheckCircle}
                size={14}
                weight="fill"
                className="text-meter-fill-success"
              />
            )}
            {tone === "danger" && (
              <Icon
                icon={WarningOctagon}
                size={14}
                weight="fill"
                className="text-meter-fill-danger"
              />
            )}
            {says}
            {pace && <span className="font-medium text-meter-text-warning"> · {pace}</span>}
          </span>
        )}
        <span aria-hidden="true" className="flex items-center gap-3">
          {expected !== undefined && (
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-1.5 rounded-[2px] border-[1.5px] border-meter-target" />
              {expectedLabel} {write(expected)}
            </span>
          )}
          {share}
        </span>
      </div>
    </div>
  );
}
