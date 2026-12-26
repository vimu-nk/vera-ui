import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWords } from "../lib/use-words";
import { chartWords } from "./chart.words";
import { type ChartColor, chartColor } from "./colors";

export interface ChartKeyItem {
  /** Names the series for `hidden` and `onToggle`. */
  key: string;
  /** What people read, in Title Case. */
  name: string;
  color: ChartColor;
  /** Its own mark, for charts that hold bars and lines together. @default the key's `mark` */
  mark?: "square" | "line";
}

export interface ChartKeyProps {
  items: readonly ChartKeyItem[];
  /** The ones that are switched off. */
  hidden?: ReadonlySet<string>;
  /** Makes each name a button that shows or hides its series. */
  onToggle?: (key: string) => void;
  /** Called with the name people point at, to bring its series forward. Nothing when they leave. */
  onActiveChange?: (key: string | null) => void;
  /** What the mark looks like: a square for bars and areas, a stroke for lines. @default "square" */
  mark?: "square" | "line";
  /** Written after each name: the number at the place someone points at. */
  values?: Readonly<Record<string, ReactNode>>;
  /** For screen readers. @default "Series" */
  label?: string;
  className?: string;
}

/**
 * Says which color is which, and shows or hides each one. The last one showing can't be hidden,
 * so a chart never goes blank by accident. Hidden series keep their color for when they return.
 */
export function ChartKey({
  items,
  hidden,
  onToggle,
  onActiveChange,
  mark = "square",
  values,
  label,
  className,
}: ChartKeyProps): ReactElement {
  const words = useWords("chart", chartWords);
  const showing = items.filter((item) => !hidden?.has(item.key)).length;
  return (
    <ul
      aria-label={label ?? words.series}
      className={cn(
        "-mx-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5 type-label-01",
        className,
      )}
    >
      {items.map((item) => {
        const off = hidden?.has(item.key) ?? false;
        const last = !off && showing === 1;
        const paint = chartColor(item.color);
        const inside = (
          <>
            <span
              aria-hidden="true"
              style={off ? { borderColor: paint } : { backgroundColor: paint, borderColor: paint }}
              className={cn(
                "shrink-0 border-[1.5px] transition-colors duration-fast-02",
                (item.mark ?? mark) === "line"
                  ? "h-1 w-3.5 rounded-full"
                  : "size-2.5 rounded-[2px]",
              )}
            />
            <span className={cn("min-w-0 break-words", off && "line-through decoration-1")}>
              {item.name}
            </span>
            {/* Kept out of the button's name, which must not change under a screen reader. */}
            {values && !off && <span aria-hidden="true">{values[item.key]}</span>}
          </>
        );
        return (
          <li
            key={item.key}
            className="min-w-0"
            {...hint(onToggle && last ? words.lastSeries : undefined)}
          >
            {onToggle ? (
              <button
                type="button"
                aria-pressed={!off}
                aria-disabled={last || undefined}
                onClick={() => !last && onToggle(item.key)}
                onPointerEnter={() => !off && onActiveChange?.(item.key)}
                onPointerLeave={() => onActiveChange?.(null)}
                onFocus={(event) =>
                  !off &&
                  event.currentTarget.matches(":focus-visible") &&
                  onActiveChange?.(item.key)
                }
                onBlur={() => onActiveChange?.(null)}
                className={cn(
                  "flex min-h-6 cursor-pointer items-center gap-1.5 rounded-plot px-1.5 text-start outline-none",
                  "transition-colors duration-fast-02 hover:bg-plot-key-background-hover",
                  "focus-visible:outline-2 focus-visible:outline-focus aria-disabled:cursor-default",
                  "pointer-coarse:min-h-8",
                  off ? "text-plot-key-text-off" : "text-plot-key-text",
                )}
              >
                {inside}
              </button>
            ) : (
              <span className="flex min-h-6 items-center gap-1.5 px-1.5 text-plot-key-text">
                {inside}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
