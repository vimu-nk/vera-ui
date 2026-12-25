import type { CSSProperties, ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";

const SHAPE = "block animate-skeleton bg-loading-skeleton reduced-motion:animate-skeleton-still";

export interface SkeletonProps {
  /** Width, such as 120 or "60%". @default "100%" */
  width?: number | string;
  /** Height, such as 32. @default 16 */
  height?: number | string;
  /** Order in the pulse: later items start a little later, so it runs down the page. */
  index?: number;
  /** How round the corners are: like a control, like a card, or not at all. @default "control" */
  radius?: "control" | "container" | "full" | "none";
  className?: string;
}

const RADII = {
  control: "rounded-control",
  container: "rounded-container",
  full: "rounded-full",
  none: "rounded-none",
};

/** A gray box in the shape of something that is still loading. */
export function Skeleton({
  width = "100%",
  height = 16,
  index = 0,
  radius = "control",
  className,
}: SkeletonProps): ReactElement {
  return (
    <span
      aria-hidden="true"
      className={cn(SHAPE, RADII[radius], className)}
      style={{ width, height, "--skeleton-index": index } as CSSProperties}
    />
  );
}

export interface SkeletonTextProps {
  /** How many lines of text are coming. @default 3 */
  lines?: number;
  /** The last line is shorter, like a real paragraph. @default "60%" */
  lastLineWidth?: string;
  /** Where these lines start in the page's pulse order. @default 0 */
  index?: number;
  /** Line height to match the text that will replace it. @default "body" */
  variant?: "body" | "heading" | "label";
  className?: string;
}

const LINE = { body: "h-3.5 my-[5px]", heading: "h-5 my-1.5", label: "h-3 my-1" };

/** Lines in the shape of a paragraph that is still loading. */
export function SkeletonText({
  lines = 3,
  lastLineWidth = "60%",
  index = 0,
  variant = "body",
  className,
}: SkeletonTextProps): ReactElement {
  return (
    <span aria-hidden="true" className={cn("block", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed placeholder lines
          key={i}
          className={cn(SHAPE, "rounded-loading", LINE[variant])}
          style={
            {
              width: i === lines - 1 && lines > 1 ? lastLineWidth : "100%",
              "--skeleton-index": index + i,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

/** A round placeholder, for avatars. */
export function SkeletonCircle({
  size = 32,
  index = 0,
  className,
}: {
  size?: number;
  index?: number;
  className?: string;
}): ReactElement {
  return <Skeleton width={size} height={size} radius="full" index={index} className={className} />;
}

export interface SkeletonGroupProps {
  /** What is loading, for screen readers: "Loading Employees". */
  label: string;
  /** Skeleton shapes in the layout of the content that is coming. */
  children: ReactNode;
  className?: string;
}

/** Wraps skeleton shapes and tells screen readers what is loading, once, instead of per shape. */
export function SkeletonGroup({ label, children, className }: SkeletonGroupProps): ReactElement {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
