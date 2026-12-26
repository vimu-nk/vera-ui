import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { usePassed } from "../lib/scroller";
import { useWords } from "../lib/use-words";
import { actionBarWords } from "./words";

export interface ActionBarProps {
  /** The buttons, the main one last: Cancel, then "Create Invoice". */
  children: ReactNode;
  /** At the other end: a Back button, or a quiet action such as Save as Draft. */
  start?: ReactNode;
  /** A short line beside the buttons: "Draft saved 2 min ago", or "3 of 5 sections done". */
  note?: ReactNode;
  /** What stands in the way, in red, instead of the note: "2 fields need your attention." */
  error?: ReactNode;
  /** Names it for screen readers. @default "Form Actions" */
  label?: string;
  className?: string;
}

/**
 * The buttons that finish a long form, always in view along the bottom. The line above them
 * shows only while there is more of the form underneath. For pages people edit now and then,
 * use the Save Bar, which appears only once something has changed.
 */
export function ActionBar({
  children,
  start,
  note,
  error,
  label,
  className,
}: ActionBarProps): ReactElement {
  const words = useWords("actionBar", actionBarWords);
  const [marker, over] = usePassed<HTMLSpanElement>("bottom");
  return (
    <>
      <section
        aria-label={label ?? words.label}
        data-held={over || undefined}
        className={cn(
          "sticky bottom-(--vera-shell-bottom,0px) z-(--vera-z-sticky) -ms-(--page-gutter,0px) -me-(--page-gutter-end,0px) shrink-0 border-t border-transparent bg-action-bar-background ps-(--page-gutter,0px) pe-(--page-gutter-end,0px)",
          "transition-[border-color] duration-fast-02 data-held:border-action-bar-border-held",
          className,
        )}
      >
        <div className="mx-auto flex w-full max-w-(--page-max,none) flex-wrap items-center gap-x-3 gap-y-2 py-3">
          {start && <div className="flex items-center gap-2">{start}</div>}
          <div
            aria-live="polite"
            className={cn(
              "min-w-0 flex-1 type-body-compact-01 max-md:order-first max-md:basis-full max-md:empty:hidden",
              error ? "text-action-bar-error" : "text-action-bar-note",
            )}
          >
            {error ?? note}
          </div>
          {/* On phones the buttons share the width, within reach of the thumb. */}
          <div className="flex items-center gap-2 max-md:flex-1 max-md:*:h-control-lg max-md:*:flex-1">
            {children}
          </div>
        </div>
      </section>
      <span ref={marker} aria-hidden="true" className="-mt-px block h-px w-px shrink-0" />
    </>
  );
}
