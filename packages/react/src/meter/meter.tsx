import { Meter as BaseMeter } from "@base-ui/react/meter";
import { CheckCircle, Warning, WarningOctagon } from "@phosphor-icons/react";
import type { CSSProperties, ReactElement, ReactNode } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";

export type MeterTone = "neutral" | "success" | "warning" | "danger";

/** A point where a level starts to mean something else. */
export interface MeterLimit {
  /** Applies from this value upwards: storage at 90 of 100. */
  from?: number;
  /** Applies under this value: a battery below 20. */
  below?: number;
  tone: MeterTone;
  /** What it means, in Title Case: "Almost Full". Color alone says too little. */
  label: string;
}

/** The limit a value has crossed, or nothing while all is normal. */
export function limitFor(value: number, limits: readonly MeterLimit[] = []): MeterLimit | null {
  let over: MeterLimit | null = null;
  let under: MeterLimit | null = null;
  for (const limit of limits) {
    if (limit.from !== undefined && value >= limit.from && limit.from >= (over?.from ?? -Infinity))
      over = limit;
    if (
      limit.below !== undefined &&
      value < limit.below &&
      limit.below <= (under?.below ?? Infinity)
    )
      under = limit;
  }
  return over ?? under;
}

export interface MeterProps {
  value: number;
  /** What counts as empty. @default 0 */
  min?: number;
  /** What counts as full. @default 100 */
  max?: number;
  /** What it measures, in Title Case: "Storage Used". Always give one; it names the meter. */
  label: string;
  /** Hide the label and value, for a table cell or a key figure. They are still read out. */
  hideLabel?: boolean;
  /** Show the value beside the label. @default true */
  showValue?: boolean;
  /** Writes the value yourself: "18 of 24 days". @default the share of the whole, "75%" */
  valueText?: string;
  /** How to write the value as a number instead: `{ type: "unit", unit: "gigabyte" }`. */
  format?: FormatValueOptions;
  /** A line under the bar. */
  description?: ReactNode;
  /** Where the tone changes and what that means. Nothing crossed keeps the normal blue. */
  limits?: readonly MeterLimit[];
  /**
   * `solid` is one bar, `chips` a row of rounded chips lying flat, `upright-chips` a taller row of
   * them standing up. Left out, it is solid unless the app sets `data-meter-style="segmented"` on
   * the page.
   */
  appearance?: "solid" | "chips" | "upright-chips";
  /** An exact number of chips, so that each one stands for something: 12 bays, 24 days. */
  chips?: number;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const HEIGHTS = { sm: "h-1", md: "h-1.5", lg: "h-2" };
const FLAT_HEIGHTS = { sm: "h-1.5", md: "h-2", lg: "h-3" };
const UPRIGHT_HEIGHTS = { sm: "h-3", md: "h-4", lg: "h-6" };
const FILLS: Record<MeterTone, string> = {
  neutral: "bg-meter-fill",
  success: "bg-meter-fill-success",
  warning: "bg-meter-fill-warning",
  danger: "bg-meter-fill-danger",
};
/** Also for a table cell, where the words have to stay out of sight. */
export const METER_TEXT: Record<MeterTone, string> = {
  neutral: "text-meter-value",
  success: "text-meter-text-success",
  warning: "text-meter-text-warning",
  danger: "text-meter-text-danger",
};
export const METER_ICONS = {
  neutral: null,
  success: CheckCircle,
  warning: Warning,
  danger: WarningOctagon,
} as const;

/**
 * How full something is right now: storage, leave taken, a bay's capacity. For work that is
 * moving toward an end, use a Progress Bar. For a value against a goal, use a Target Bar.
 */
export function Meter({
  value,
  min = 0,
  max = 100,
  label,
  hideLabel = false,
  showValue = true,
  valueText,
  format,
  description,
  limits,
  chips,
  appearance = chips ? "chips" : undefined,
  size = "md",
  className,
}: MeterProps): ReactElement {
  const settings = useFormat();
  const share = max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;
  const limit = limitFor(value, limits);
  const tone = limit?.tone ?? "neutral";
  const text =
    valueText ??
    (format
      ? formatValue(value, format, settings)
      : formatValue(share, { type: "percent", decimals: 0 }, settings));
  const icon = METER_ICONS[tone];
  return (
    <BaseMeter.Root
      value={Math.max(min, Math.min(max, value))}
      min={min}
      max={max}
      aria-valuetext={limit ? `${text}, ${limit.label}` : text}
      data-tone={tone}
      className={cn("grid w-full grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5", className)}
    >
      <BaseMeter.Label
        className={cn(
          "min-w-0 type-label-01 break-words text-meter-label",
          hideLabel && "sr-only col-span-2",
        )}
      >
        {label}
      </BaseMeter.Label>
      {!hideLabel && (
        <span
          aria-hidden="true"
          className="flex items-center gap-1.5 justify-self-end type-label-01 tabular-nums text-meter-value"
        >
          {limit && (
            <span className={cn("flex items-center gap-1 font-medium", METER_TEXT[tone])}>
              {icon && <Icon icon={icon} size={14} weight="fill" />}
              {limit.label}
            </span>
          )}
          {showValue && <span>{text}</span>}
        </span>
      )}
      <BaseMeter.Track
        style={chips ? ({ "--vera-chip": `calc(100% / ${chips})` } as CSSProperties) : undefined}
        className={cn(
          "relative col-span-2 overflow-hidden rounded-meter bg-meter-track",
          appearance === "upright-chips"
            ? UPRIGHT_HEIGHTS[size]
            : appearance === "chips"
              ? FLAT_HEIGHTS[size]
              : HEIGHTS[size],
          appearance === "upright-chips" && "rounded-none chips-upright",
          appearance === "chips" && "rounded-none chips-flat",
          appearance === undefined && "segmented:h-2 segmented:rounded-none segmented:chips-flat",
        )}
      >
        <BaseMeter.Indicator
          style={{ width: `${share * 100}%` }}
          className={cn(
            "h-full rounded-[inherit] transition-[width,background-color] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
            FILLS[tone],
          )}
        />
      </BaseMeter.Track>
      {description && (
        <div className="col-span-2 type-helper-01 text-meter-helper">{description}</div>
      )}
    </BaseMeter.Root>
  );
}
