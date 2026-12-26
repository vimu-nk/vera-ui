import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { chartWords } from "./chart.words";
import { type ChartColor, chartColor } from "./colors";

export interface ChartTooltipRow {
  /** Names the row, for `active`. */
  key: string;
  /** The name of the series, in Title Case. */
  name: string;
  /** Already formatted. Nothing shows "No data". */
  value: string | null;
  color?: ChartColor;
  /** What its mark looks like. @default the tooltip's own `mark` */
  mark?: "square" | "line";
}

export interface ChartTooltipProps {
  /** The place on the chart: "December 2026". */
  title: ReactNode;
  /** "So Far" or "Forecast", when the numbers are not final. */
  state?: string;
  /** One line for each series. */
  rows?: readonly ChartTooltipRow[];
  /** The one the pointer is on. */
  active?: string;
  /** Under a line: the total, or how it compares. */
  footer?: ReactNode;
  /** Anything else, in place of the rows. */
  children?: ReactNode;
  /** `line` draws the mark as a stroke. @default "square" */
  mark?: "square" | "line";
  className?: string;
}

/** The inside of a chart's tooltip: where you are, then every series there with its value. */
export function ChartTooltip({
  title,
  state,
  rows = [],
  active,
  footer,
  children,
  mark = "square",
  className,
}: ChartTooltipProps): ReactElement {
  const words = useWords("chart", chartWords);
  const many = rows.length > 1;
  return (
    <div
      className={cn(
        "flex w-max max-w-72 min-w-36 flex-col gap-1.5 rounded-plot border border-plot-tip-border bg-plot-tip-background px-3 py-2 text-start font-sans text-plot-tip-text shadow-overlay",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 type-label-01 text-plot-tip-muted">
        <span>{title}</span>
        {state && <span className="font-medium text-plot-tip-text">{state}</span>}
      </div>
      {children}
      <div className="flex flex-col gap-1">
        {rows.map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between gap-4 type-body-compact-01"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {row.color && (
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: chartColor(row.color) }}
                  className={cn(
                    "shrink-0",
                    (row.mark ?? mark) === "line"
                      ? "h-1 w-3 rounded-full"
                      : "size-2.5 rounded-[2px]",
                  )}
                />
              )}
              <span
                className={cn("truncate", many && active === row.key ? "font-semibold" : undefined)}
              >
                {row.name}
              </span>
            </span>
            <span
              className={cn(
                "whitespace-nowrap tabular-nums",
                row.value === null
                  ? "text-plot-tip-muted"
                  : (!many || active === row.key) && "font-semibold",
              )}
            >
              {row.value ?? words.noData}
            </span>
          </div>
        ))}
      </div>
      {footer && (
        <div className="border-t border-plot-tip-border pt-1.5 type-label-01 text-plot-tip-muted">
          {footer}
        </div>
      )}
    </div>
  );
}
