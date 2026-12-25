import { type ReactElement, type ReactNode, useEffect, useRef } from "react";
import { cn } from "../lib/cn";

export type ResultStatus = "success" | "error" | "warning" | "info";

const COLORS: Record<ResultStatus, string> = {
  success: "stroke-empty-state-success",
  error: "stroke-empty-state-danger",
  warning: "stroke-empty-state-warning",
  info: "stroke-empty-state-info",
};
// The mark inside the ring: a check mark, a cross, an exclamation mark or an i.
const MARKS: Record<ResultStatus, string> = {
  success: "M15 25l6 6 12-13",
  error: "M17 17l14 14M31 17L17 31",
  warning: "M24 14v12M24 33v0.5",
  info: "M24 22v12M24 15v0.5",
};

export interface ResultProps {
  /** How the flow ended. */
  status: ResultStatus;
  /** In Title Case: "Payment Sent", "Import Failed: 12 Rows Need Fixing". */
  title: string;
  /** What happened and what happens next, in full sentences. */
  children?: ReactNode;
  /** Next steps, such as View Pay stub and Back to Payroll. */
  actions?: ReactNode;
  /** Details under the actions, such as a reference number or a list of rows to fix. */
  details?: ReactNode;
  /** Moves focus to the title when it appears, so screen readers start there. @default true */
  focusOnMount?: boolean;
  /** @default 1 */
  headingLevel?: 1 | 2 | 3;
  className?: string;
}

/**
 * A full screen for the end of a flow, such as Payment Sent. The mark draws itself once
 * (a check mark, a cross), which explains the outcome; reduced motion shows it already drawn.
 */
export function Result({
  status,
  title,
  children,
  actions,
  details,
  focusOnMount = true,
  headingLevel = 1,
  className,
}: ResultProps): ReactElement {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusOnMount) heading.current?.focus();
  }, [focusOnMount]);
  const Heading = `h${headingLevel}` as const;
  const draw = "[stroke-dasharray:1] animate-draw reduced-motion:animate-none";
  return (
    <div
      data-status={status}
      className={cn(
        "mx-auto flex max-w-lg flex-col items-center gap-5 py-16 text-center",
        className,
      )}
    >
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className={cn("size-20 fill-none", COLORS[status])}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle
          cx="24"
          cy="24"
          r="21"
          pathLength={1}
          className={cn(draw, "-rotate-90 origin-center [transform-box:fill-box]")}
        />
        <path d={MARKS[status]} pathLength={1} className={cn(draw, "[animation-delay:250ms]")} />
      </svg>
      <div className="flex flex-col gap-2">
        <Heading
          ref={heading}
          tabIndex={-1}
          className="type-heading-04 text-empty-state-title outline-none"
        >
          {title}
        </Heading>
        {children && <div className="type-body-02 text-empty-state-text">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center justify-center gap-2">{actions}</div>}
      {details && <div className="w-full text-left">{details}</div>}
    </div>
  );
}
