import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { Spinner as BaseSpinner } from "../lib/spinner";

const SIZES = {
  xs: "size-3",
  sm: "size-icon-sm",
  md: "size-icon-md",
  lg: "size-icon-lg",
  xl: "size-8",
};

export interface SpinnerProps {
  /** @default "md" */
  size?: keyof typeof SIZES;
  /**
   * What is busy, for screen readers: "Loading Employees". Leave it out when something
   * nearby already says so (a button's own label, a status message).
   */
  label?: string;
  /** Inherit the text color instead of Vera blue, for spinners on colored surfaces. */
  inherit?: boolean;
  className?: string;
}

/** A small busy indicator for things that take a moment and have no known length. */
export function Spinner({
  size = "md",
  label,
  inherit = false,
  className,
}: SpinnerProps): ReactElement {
  const spinner = (
    <BaseSpinner className={cn(SIZES[size], !inherit && "text-loading-spinner", className)} />
  );
  if (!label) return spinner;
  return (
    <span role="status" className="inline-flex">
      {spinner}
      <span className="sr-only">{label}</span>
    </span>
  );
}
