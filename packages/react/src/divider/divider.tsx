import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";

export interface DividerProps {
  /** A word or two in the middle of the line, such as "or". */
  children?: ReactNode;
  /** Which way the line runs. Give the row around an upright one a height. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** Where the words sit. @default "center" */
  align?: "start" | "center";
  /** A darker line, between things that must not be mixed up. @default false */
  strong?: boolean;
  className?: string;
}

/**
 * A thin line between two things. Space alone is often enough: use a line when the things look
 * alike, or when a choice needs its "or".
 */
export function Divider({
  children,
  orientation = "horizontal",
  align = "center",
  strong = false,
  className,
}: DividerProps): ReactElement {
  const line = strong ? "bg-divider-line-strong" : "bg-divider-line";
  if (children !== undefined && orientation === "horizontal") {
    return (
      <div className={cn("flex w-full items-center gap-3", className)}>
        <span
          aria-hidden="true"
          className={cn("h-px", line, align === "start" ? "w-4 shrink-0" : "flex-1")}
        />
        <span className="shrink-0 type-label-01 text-divider-text">{children}</span>
        <span aria-hidden="true" className={cn("h-px flex-1", line)} />
      </div>
    );
  }
  if (orientation === "vertical") {
    return (
      // biome-ignore lint/a11y/useSemanticElements: an hr cannot stand upright
      <div
        role="separator"
        aria-orientation="vertical"
        className={cn("w-px shrink-0 self-stretch", line, className)}
      />
    );
  }
  return <hr className={cn("m-0 h-px w-full shrink-0 border-0", line, className)} />;
}
