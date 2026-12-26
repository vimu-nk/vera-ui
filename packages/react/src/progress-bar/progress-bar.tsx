import { Progress } from "@base-ui/react/progress";
import { CheckCircle, XCircle } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { progressBarWords } from "./words";

export interface ProgressBarProps {
  /** From 0 to `max`, or null when the length is unknown. */
  value: number | null;
  /** The value that means it is done. @default 100 */
  max?: number;
  /** What is happening, in Title Case: "Importing Employees". Always give one; it names the bar. */
  label: string;
  /** Hide the label visually, for tight spaces. It is still read out. */
  hideLabel?: boolean;
  /** A line under the bar, such as "1,200 of 2,400 rows" or "About 2 min left". */
  description?: ReactNode;
  /** Show the percentage. @default true */
  showValue?: boolean;
  /** active while it runs; success and error are how it ended. @default "active" */
  status?: "active" | "success" | "error";
  /** bar, or a small ring for table cells and cards. @default "bar" */
  shape?: "bar" | "ring";
  /** Bar thickness. @default "md" */
  size?: "sm" | "md" | "lg";
  /**
   * A row of chips instead of a solid bar. Usually set app-wide with `data-meter-style="segmented"`
   * on `<html>`; this prop forces it for one bar.
   */
  segmented?: boolean;
  className?: string;
}

const HEIGHTS = { sm: "h-1", md: "h-1.5", lg: "h-2" };
const FILLS = {
  active: "bg-progress-fill",
  success: "bg-progress-fill-success",
  error: "bg-progress-fill-danger",
};
// Segments come from a mask, so the solid fill still animates smoothly underneath.

/**
 * How far a task with a known length has got: label, value and an optional line such as time
 * left. It ends in a Success or Failed state. Unknown length shows a traveling bar.
 */
export function ProgressBar({
  value,
  max = 100,
  label,
  hideLabel = false,
  description,
  showValue = true,
  status = "active",
  shape = "bar",
  size = "md",
  segmented,
  className,
}: ProgressBarProps): ReactElement {
  const words = useWords("progressBar", progressBarWords);
  const percent = value === null ? null : Math.max(0, Math.min(100, (value / max) * 100));
  const ended = status !== "active";
  const valueText = ended ? (status === "success" ? words.complete : words.failed) : undefined;

  if (shape === "ring") {
    const r = 9;
    const length = 2 * Math.PI * r;
    return (
      <Progress.Root
        value={value}
        max={max}
        aria-valuetext={valueText}
        className={cn("inline-flex items-center gap-2", className)}
      >
        <span className="relative inline-flex size-6 shrink-0">
          {ended ? (
            <Icon
              icon={status === "success" ? CheckCircle : XCircle}
              size="lg"
              weight="fill"
              className={cn(
                "animate-pop reduced-motion:animate-none",
                status === "success" ? "text-progress-fill-success" : "text-progress-fill-danger",
              )}
            />
          ) : (
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={cn("size-6 -rotate-90", percent === null && "animate-spin")}
            >
              <circle
                cx="12"
                cy="12"
                r={r}
                fill="none"
                strokeWidth="3"
                className="stroke-progress-track"
              />
              <circle
                cx="12"
                cy="12"
                r={r}
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                className="stroke-progress-fill transition-[stroke-dashoffset] duration-moderate-02"
                strokeDasharray={length}
                strokeDashoffset={length * (1 - (percent ?? 25) / 100)}
              />
            </svg>
          )}
        </span>
        <span className="flex min-w-0 flex-col">
          <Progress.Label
            className={cn("type-body-compact-01 text-progress-label", hideLabel && "sr-only")}
          >
            {label}
          </Progress.Label>
          {showValue && percent !== null && !ended && (
            <span className="type-helper-01 tabular-nums text-progress-value">
              {Math.round(percent)}%
            </span>
          )}
        </span>
      </Progress.Root>
    );
  }

  return (
    <Progress.Root
      value={value}
      max={max}
      aria-valuetext={valueText}
      data-status={status}
      className={cn("grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5", className)}
    >
      <Progress.Label
        className={cn("type-label-01 text-progress-label", hideLabel && "sr-only col-span-2")}
      >
        {label}
      </Progress.Label>
      {!hideLabel && (
        <span className="flex items-center gap-1 justify-self-end type-label-01 tabular-nums text-progress-value">
          {ended ? (
            <>
              <Icon
                icon={status === "success" ? CheckCircle : XCircle}
                size="sm"
                weight="fill"
                className={cn(
                  "animate-pop reduced-motion:animate-none",
                  status === "success" ? "text-progress-fill-success" : "text-progress-fill-danger",
                )}
              />
              {valueText}
            </>
          ) : (
            showValue && percent !== null && <Progress.Value />
          )}
        </span>
      )}
      <Progress.Track
        className={cn(
          "relative col-span-2 overflow-hidden rounded-progress bg-progress-track",
          HEIGHTS[size],
          segmented === true
            ? "h-2 rounded-none chips-flat"
            : segmented === undefined &&
                "segmented:h-2 segmented:rounded-none segmented:chips-flat",
        )}
      >
        <Progress.Indicator
          className={cn(
            "h-full rounded-[inherit] transition-[width,background-color] duration-moderate-02 ease-productive-standard",
            FILLS[status],
            percent === null && "w-2/5! animate-loading-bar reduced-motion:animate-none",
          )}
        />
      </Progress.Track>
      {description && (
        <div className="col-span-2 type-helper-01 text-progress-helper">{description}</div>
      )}
    </Progress.Root>
  );
}
