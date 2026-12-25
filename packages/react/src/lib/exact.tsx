import { type ReactElement, type ReactNode, useState } from "react";
import { Tooltip } from "../tooltip/tooltip";
import { cn } from "./cn";
import { hint } from "./hint";

export interface ExactTextProps {
  /** What shows at first: "5 min ago", "1.2M". */
  children: ReactNode;
  /** The whole truth: "December 21, 2026 at 2:05 PM", "1,240,000". */
  exact: string;
  /**
   * False inside a link or a button, where a second button is not allowed. Screen readers still
   * hear the exact words. @default true
   */
  interactive?: boolean;
  className?: string;
}

/**
 * Short text with its exact version one step away: hover or focus shows it in a tooltip, and a
 * click or tap swaps it in place, so touch screens are not left out.
 */
export function ExactText({
  children,
  exact,
  interactive = true,
  className,
}: ExactTextProps): ReactElement {
  const [open, setOpen] = useState(false);
  const spoken = <span className="sr-only select-none"> ({exact})</span>;
  if (!interactive) {
    return (
      <span {...hint(exact)} className={className}>
        {children}
        {spoken}
      </span>
    );
  }
  return (
    <Tooltip content={exact} disabled={open}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "relative cursor-pointer rounded-[2px] text-start [font:inherit] text-inherit underline decoration-transparent decoration-dotted underline-offset-[0.25em]",
          "transition-[text-decoration-color] duration-fast-02 hover:decoration-current",
          "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
          className,
        )}
      >
        {open ? (
          exact
        ) : (
          <>
            {children}
            {spoken}
          </>
        )}
      </button>
    </Tooltip>
  );
}
