import { ArrowDown, ArrowUp, Minus } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { trendWords } from "./words";

/** Which way is good news. More sales is `up`; more late payments is `down`. */
export type GoodDirection = "up" | "down" | "neutral";

/**
 * The change from one value to another as a share, so 0.08 is 8% more. Nothing when there is no
 * earlier value to compare with, because a change from zero has no percentage.
 */
export function changeBetween(
  now: number | null | undefined,
  before: number | null | undefined,
): number | null {
  if (now == null || before == null || before === 0) return null;
  return (now - before) / Math.abs(before);
}

export interface TrendProps extends FormatValueOptions {
  /** How much it moved: 0.08 is up 8%, -0.03 is down 3%. Nothing when it can't be compared. */
  change: number | null | undefined;
  /** Colors the change by whether it is good news, not by its direction. @default "up" */
  goodWhen?: GoodDirection;
  /** What it is compared with: "on last month". Always say it, here or right beside it. */
  comparison?: ReactNode;
  /** Shown when `change` is nothing. @default "Nothing to compare yet" */
  emptyText?: string;
  /** @default "md" */
  size?: "sm" | "md";
  className?: string;
}

const LOOK = {
  good: "bg-trend-good-background text-trend-good-text",
  bad: "bg-trend-bad-background text-trend-bad-text",
  neutral: "bg-trend-neutral-background text-trend-neutral-text",
};

/**
 * How a number moved, as an arrow and the change. The arrow says which way it went and the
 * color says whether that is good, so fewer late payments points down and still shows as good.
 */
export function Trend({
  change,
  goodWhen = "up",
  comparison,
  emptyText,
  size = "md",
  className,
  type = "percent",
  ...format
}: TrendProps): ReactElement {
  const words = useWords("trend", trendWords);
  const settings = useFormat();
  if (change === null || change === undefined || Number.isNaN(change)) {
    return (
      <span className={cn("type-helper-01 text-trend-comparison", className)}>
        {emptyText ?? words.nothing}
      </span>
    );
  }
  const options: FormatValueOptions = {
    ...format,
    type,
    decimals:
      format.decimals ?? (type === "percent" ? (Math.abs(change) < 0.1 ? 1 : 0) : undefined),
  };
  const amount = formatValue(Math.abs(change), options, settings);
  // 0.04% reads as 0.0%, which is no change to the reader.
  const flat = amount === formatValue(0, options, settings);
  const up = change > 0;
  const verdict =
    flat || goodWhen === "neutral" ? "neutral" : up === (goodWhen === "up") ? "good" : "bad";
  const shown = type === "percent" ? amount.replace(/([.,])0(?=\D*$)/, "") : amount;
  return (
    <span
      data-verdict={verdict}
      className={cn(
        "inline-flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5",
        size === "sm" ? "type-helper-01" : "type-body-compact-01",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-0.5 rounded-trend ps-1 pe-1.5 font-semibold whitespace-nowrap tabular-nums",
          size === "md" && "py-0.5",
          LOOK[verdict],
        )}
      >
        <Icon icon={flat ? Minus : up ? ArrowUp : ArrowDown} size="xs" weight="bold" />
        {!flat && <span className="sr-only">{up ? words.up : words.down} </span>}
        {flat ? words.noChange : shown}
      </span>
      {comparison && <span className="text-trend-comparison">{comparison}</span>}
      {verdict !== "neutral" && (
        <span className="sr-only">{verdict === "good" ? words.better : words.worse}</span>
      )}
    </span>
  );
}
