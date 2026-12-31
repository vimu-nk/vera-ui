import type { ComponentProps, CSSProperties, ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";

const GAP = {
  sm: "gap-3 compact:gap-2",
  md: "gap-4 compact:gap-3",
  lg: "gap-section-gap",
} as const;

/** Shares of the row. */
export type GridSpan = "quarter" | "third" | "half" | "two-thirds" | "three-quarters" | "full";

export interface LayoutGridProps {
  /** `GridItem`s with a share each, or any parts when `min` is set. */
  children: ReactNode;
  /**
   * Equal columns, as many as fit, each at least this wide: "16rem". Leave it out to give each
   * `GridItem` its own share.
   */
  min?: string;
  /** Space between the parts. @default "md" */
  gap?: keyof typeof GAP;
  className?: string;
}

/**
 * Lays out cards and sections in columns. It looks at the room it has, not at the screen, so it
 * also gets narrower columns right beside an open Side Panel or inside a Split View.
 */
export function LayoutGrid({
  children,
  min,
  gap = "md",
  className,
}: LayoutGridProps): ReactElement {
  return (
    <div className={cn("@container/grid w-full min-w-0", className)}>
      <div
        className={cn("grid", GAP[gap], !min && "grid-cols-12")}
        style={
          min
            ? ({
                gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${min}), 1fr))`,
              } as CSSProperties)
            : undefined
        }
      >
        {children}
      </div>
    </div>
  );
}

/*
 * Below 28rem everything takes the whole row. Up to 42rem quarters pair up, and the larger parts take
 * a row each. From there on every part has its own share, so a row is never half empty.
 */
const SPAN: Record<GridSpan, string> = {
  quarter: "col-span-12 @md/grid:col-span-6 @2xl/grid:col-span-3",
  third: "col-span-12 @2xl/grid:col-span-4",
  half: "col-span-12 @2xl/grid:col-span-6",
  "two-thirds": "col-span-12 @2xl/grid:col-span-8",
  "three-quarters": "col-span-12 @2xl/grid:col-span-9",
  full: "col-span-12",
};

export interface GridItemProps extends ComponentProps<"div"> {
  /** Its share of the row while there is room. @default "full" */
  span?: GridSpan;
}

/** One part of a Layout Grid. Its content fills the height of the row. */
export function GridItem({ span = "full", className, ...rest }: GridItemProps): ReactElement {
  return <div {...rest} className={cn("grid min-w-0", SPAN[span], className)} />;
}
