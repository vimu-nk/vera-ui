import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { priorityWords } from "./words";

export type Priority = "critical" | "high" | "medium" | "low";

const LEVEL: Record<Priority, number> = { low: 1, medium: 2, high: 3, critical: 4 };
const FILL: Record<Priority, string> = {
  low: "fill-priority-low",
  medium: "fill-priority-medium",
  high: "fill-priority-high",
  critical: "fill-priority-critical",
};

export interface PriorityIndicatorProps {
  /** How urgent it is. */
  priority: Priority;
  /** Show the word next to the bars. Without it the bars get a tooltip and a spoken name. @default true */
  showLabel?: boolean;
  /** Your own words, for example { critical: "Urgent" }. */
  labels?: Partial<Record<Priority, string>>;
  className?: string;
}

/**
 * Critical, High, Medium or Low as rising bars, like a signal meter: the number of lit bars
 * tells the level, so it never depends on color alone.
 */
export function PriorityIndicator({
  priority,
  showLabel = true,
  labels,
  className,
}: PriorityIndicatorProps): ReactElement {
  const words = useWords("priority", priorityWords);
  const word = labels?.[priority] ?? words[priority];
  const level = LEVEL[priority];
  return (
    <span
      data-priority={priority}
      className={cn(
        "inline-flex items-center gap-1.5 align-middle type-body-compact-01 text-priority-text whitespace-nowrap",
        className,
      )}
      {...(showLabel ? {} : { role: "img", "aria-label": words.spoken(word), title: word })}
    >
      <svg viewBox="0 0 16 16" className="size-icon-sm shrink-0" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={0.5 + i * 4}
            y={10 - i * 3}
            width={3}
            height={5 + i * 3}
            rx={1}
            className={i < level ? FILL[priority] : "fill-priority-off"}
          />
        ))}
      </svg>
      {showLabel && word}
    </span>
  );
}
