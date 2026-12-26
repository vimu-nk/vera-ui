import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useLayoutEffect, useRef } from "react";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { useShortcut } from "../lib/overlay";
import { useStepMotion } from "../lib/step-motion";
import { useWords } from "../lib/use-words";
import { recordPagerWords } from "./words";

export interface RecordPagerProps {
  /** Shows the record above. Leave out on the first one. */
  onPrevious?: () => void;
  /** Shows the record below. Leave out on the last one. */
  onNext?: () => void;
  /** What is being stepped through, in Title Case: "Invoice". @default "Record" */
  noun?: string;
  /** Where it sits in the list people came from, from 1. */
  position?: number;
  /** How many are in that list. */
  total?: number;
  /** Alt and the up and down arrows step too. @default true */
  shortcuts?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Previous and Next for one record at a time, in the order of the list people came from, so a
 * stack of approvals takes one key each. Wrap the record in a StepTransition to see it slide.
 */
export function RecordPager({
  onPrevious,
  onNext,
  noun: given,
  position,
  total,
  shortcuts = true,
  size = "md",
  className,
}: RecordPagerProps): ReactElement {
  const words = useWords("recordPager", recordPagerWords);
  const noun = given ?? words.noun;
  const write = useCount();
  useShortcut(["alt", "arrowup"], () => onPrevious?.(), shortcuts && Boolean(onPrevious));
  useShortcut(["alt", "arrowdown"], () => onNext?.(), shortcuts && Boolean(onNext));
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {position !== undefined && (
        <span
          aria-live="polite"
          aria-atomic="true"
          className="me-1.5 whitespace-nowrap type-body-compact-01 text-pager-text tabular-nums"
        >
          <span className="sr-only">{noun} </span>
          {words.place(write(position), total === undefined ? undefined : write(total))}
        </span>
      )}
      <IconButton
        icon={CaretUp}
        label={words.previous(noun)}
        shortcut={shortcuts ? ["alt", "up"] : undefined}
        size={size}
        disabled={!onPrevious}
        focusableWhenDisabled
        onClick={onPrevious}
      />
      <IconButton
        icon={CaretDown}
        label={words.next(noun)}
        shortcut={shortcuts ? ["alt", "down"] : undefined}
        size={size}
        disabled={!onNext}
        focusableWhenDisabled
        onClick={onNext}
      />
    </div>
  );
}

export interface StepTransitionProps {
  /** Where the content sits in its list. A higher number slides in from below or the right. */
  step: number;
  /** y for records in a list, x for steps in a flow. @default "y" */
  axis?: "x" | "y";
  children: ReactNode;
  className?: string;
}

/**
 * Slides new content in from the side it came from when `step` changes. Use it for a record
 * with a Record Pager, or for the parts of a flow with Steps. Fast stepping swaps at once.
 */
export function StepTransition({
  step,
  axis = "y",
  children,
  className,
}: StepTransitionProps): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const before = useRef(step);
  const play = useStepMotion(axis);
  useLayoutEffect(() => {
    if (before.current === step) return;
    const way = step > before.current ? 1 : -1;
    before.current = step;
    play(way, ref.current);
  }, [step, play]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
