import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { useWords } from "../lib/use-words";
import { LiveValue } from "../live-value/live-value";
import { capacityRowWords } from "./words";

export interface CapacitySpan {
  id: string;
  /** What the column stands for, in full: "Wednesday, December 23". */
  label: string;
  /** Hours planned, people booked, bays taken. */
  used: number;
  /** How much there is. Zero when it is closed. */
  capacity: number;
  /** For a row under a schedule: the moments it covers. */
  from?: number;
  /** Where the column ends on the schedule. */
  to?: number;
}

/**
 * Says it in words: "Over by 2 h", "Full", "3 h free". For another language than English, give
 * it your own words last.
 */
export function capacityWords(
  { used, capacity }: Pick<CapacitySpan, "used" | "capacity">,
  write: (amount: number) => string,
  words: typeof capacityRowWords = capacityRowWords,
): string {
  const left = Math.round((capacity - used) * 10) / 10;
  if (capacity === 0 && used === 0) return words.closed;
  if (left < 0) return words.over(write(-left));
  if (left === 0) return words.full;
  return words.free(write(left));
}

export interface CapacityRowProps {
  /** What is counted, in Title Case: "Mechanic Hours". */
  label: string;
  /** One column for each day, shift or hour. */
  spans: readonly CapacitySpan[];
  /** "h", "people", "bays". */
  unit?: string;
  /** Writes an amount. @default the number and its unit */
  format?: (amount: number) => string;
  /** Under half full counts as quiet, and says so in a softer color. @default 0.5 */
  quietUnder?: number;
  /** Places each column on a schedule's ruler. Without it, columns share the width. */
  place?: (span: CapacitySpan) => { left: number; width: number } | null;
  /** Hides the label when a schedule already shows it in its own column. */
  hideLabel?: boolean;
  /** Shows the label of each column above it. @default true without `place` */
  showColumns?: boolean;
  /** Under the label. */
  note?: ReactNode;
  className?: string;
}

/**
 * How full each hour, day or week is. Every column says what is left, or how much is too much,
 * in words. The bar goes past its mark when there is more work than room.
 */
export function CapacityRow({
  label,
  spans,
  unit,
  format,
  quietUnder = 0.5,
  place,
  hideLabel,
  showColumns = !place,
  note,
  className,
}: CapacityRowProps): ReactElement {
  const words = useWords("capacityRow", capacityRowWords);
  const write =
    format ?? ((amount: number) => `${Math.round(amount * 10) / 10}${unit ? ` ${unit}` : ""}`);
  return (
    <section aria-label={label} className={cn("min-w-0", className)}>
      {!hideLabel && (
        <div className="mb-2 flex items-baseline gap-2">
          <span className="type-heading-compact-01 text-capacity-value">{label}</span>
          {note && <span className="type-helper-01 text-capacity-text">{note}</span>}
        </div>
      )}
      <ul className={cn("m-0 list-none p-0", place ? "relative h-11" : "flex gap-3")}>
        {spans.map((span) => {
          const at = place?.(span);
          if (place && !at) return null;
          const most = Math.max(span.capacity, span.used, 0.0001);
          const over = span.used > span.capacity;
          const share = span.capacity > 0 ? span.used / span.capacity : 0;
          const says = capacityWords(span, write, words);
          const used = words.used(write(span.used), write(span.capacity));
          const closed = span.capacity === 0 && span.used === 0;
          const tight = at ? at.width < 72 : false;
          const left = Math.round((span.capacity - span.used) * 10) / 10;
          return (
            <li
              key={span.id}
              className={cn("min-w-0", at ? "absolute inset-y-0 px-1.5 py-1.5" : "flex-1")}
              style={at ? { left: at.left, width: at.width } : undefined}
              {...hint(`${span.label}: ${used}, ${says}`)}
            >
              {showColumns && (
                <span className="mb-1 block truncate type-label-01 text-capacity-text">
                  {span.label}
                </span>
              )}
              <span className="sr-only">
                {showColumns ? "" : `${span.label}: `}
                {used},{" "}
              </span>
              <span
                className={cn(
                  "block truncate type-label-01 tabular-nums",
                  over
                    ? "font-semibold text-capacity-over-text"
                    : closed
                      ? "text-capacity-text"
                      : share < quietUnder
                        ? "text-capacity-under-text"
                        : "font-medium text-capacity-value",
                )}
              >
                {tight ? (
                  <>
                    <span aria-hidden>
                      {closed
                        ? ""
                        : left === 0
                          ? words.full
                          : `${left < 0 ? "+" : ""}${Math.abs(left)}`}
                    </span>
                    <span className="sr-only">{says}</span>
                  </>
                ) : (
                  <LiveValue value={says} />
                )}
              </span>
              <span
                aria-hidden
                className="relative mt-1 block h-1.5 overflow-hidden rounded-full bg-capacity-track"
              >
                {!closed && (
                  <span
                    className={cn(
                      "absolute inset-0 origin-left transition-[scale] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
                      over
                        ? "bg-capacity-over"
                        : share >= 1
                          ? "bg-capacity-full"
                          : share < quietUnder
                            ? "bg-capacity-under"
                            : "bg-capacity-fill",
                    )}
                    style={{ scale: `${span.used / most} 1` }}
                  />
                )}
                {over && span.capacity > 0 && (
                  <>
                    <span
                      className="absolute inset-0 origin-left bg-capacity-full transition-[scale] duration-moderate-01 ease-productive-standard reduced-motion:transition-none"
                      style={{ scale: `${span.capacity / most} 1` }}
                    />
                    {/* The mark where the room ends. */}
                    <span
                      className="absolute inset-y-0 w-0.5 bg-schedule-background"
                      style={{ left: `${(span.capacity / most) * 100}%` }}
                    />
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
