import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowRight,
  ArrowUUpLeft,
  Warning,
} from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useEffect, useState } from "react";
import { Button } from "../button/button";
import { ConfirmPopover } from "../confirm-popover/confirm-popover";
import { Icon } from "../icon/icon";
import { formatShortcut } from "../kbd/kbd";
import { kbdWords } from "../kbd/words";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { folding, useLeaving } from "../lib/leaving";
import { isTyping } from "../lib/overlay";
import { useIsApple } from "../lib/platform";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { LiveValue } from "../live-value/live-value";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import type { DraftPlanState } from "./use-draft-plan";
import { draftPlanWords } from "./words";

export interface DraftChange {
  id: string;
  /** What moved, in Title Case: "Brake Check". */
  title: string;
  /** Where it was: "Bay 2, 9:00 to 10:30 AM". Nothing when it is new. */
  from?: ReactNode;
  /** Where it goes. */
  to: ReactNode;
  /** Who has to know: the driver, the mechanic. */
  people?: readonly string[];
  /** Something to look at before publishing: "Overlaps Oil Change". */
  problem?: string;
}

export interface DraftPlanBarProps {
  /** What `useDraftPlan` returns. */
  plan: Pick<
    DraftPlanState<{ id: string }>,
    | "undo"
    | "redo"
    | "canUndo"
    | "canRedo"
    | "discard"
    | "publish"
    | "publishing"
    | "error"
    | "revert"
  >;
  /** The same changes in words. */
  changes: readonly DraftChange[];
  /** @default "Publish" */
  publishLabel?: string;
  /** `sticky` keeps it at the bottom of its container, `fixed` of the window. @default "sticky" */
  position?: "fixed" | "sticky" | "static";
  className?: string;
}

/**
 * Shows that people work in a copy of the plan: how much moved, who it affects, and a way back
 * for each change. Nobody else sees any of it before Publish.
 */
export function DraftPlanBar({
  plan,
  changes,
  publishLabel,
  position = "sticky",
  className,
}: DraftPlanBarProps): ReactElement | null {
  const words = useWords("draftPlan", draftPlanWords);
  const apple = useIsApple();
  const keys = useWords("kbd", kbdWords);
  const [open, setOpen] = useState(false);
  const rows = useLeaving(changes);
  const people = [...new Set(changes.flatMap((each) => each.people ?? []))];
  const problems = changes.filter((each) => each.problem).length;
  const { undo, redo, canUndo, canRedo } = plan;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(apple ? event.metaKey : event.ctrlKey) || event.key.toLowerCase() !== "z") return;
      if (isTyping(event)) return;
      const back = !event.shiftKey;
      if (back ? !canUndo : !canRedo) return;
      event.preventDefault();
      if (back) undo();
      else redo();
      announce(back ? words.undone : words.redone);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [apple, undo, redo, canUndo, canRedo, words]);

  if (changes.length === 0 && !canUndo && !canRedo) return null;
  const count = words.changes(changes.length);
  return (
    <section
      aria-label={words.label}
      className={cn(
        "z-30 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-draft border border-draft-border bg-draft-background py-2 ps-4 pe-2 shadow-overlay",
        "animate-rise reduced-motion:animate-none",
        position === "fixed" &&
          "fixed bottom-[calc(1rem+var(--vera-shell-bottom,0px))] left-(--vera-shell-middle,50%) w-[min(46rem,calc(100vw-2rem))] -translate-x-1/2",
        position === "sticky" && "sticky bottom-[calc(1rem+var(--vera-shell-bottom,0px))] w-full",
        className,
      )}
    >
      <p className="m-0 min-w-0 flex-1 basis-40 type-body-compact-01 text-draft-text">
        <span className="font-medium">{words.draft}</span>, <LiveValue value={count} />
        {people.length > 0 && (
          <span className="text-draft-row-text"> {words.forPeople(people.length)}</span>
        )}
        {problems > 0 && (
          <span className="ms-2 inline-flex items-center gap-1 text-schedule-clash-text">
            <Icon icon={Warning} size="sm" weight="fill" />
            {words.toCheck(problems)}
          </span>
        )}
        {plan.error && (
          <span role="alert" className="block type-helper-01 text-schedule-clash-text">
            {plan.error}
          </span>
        )}
      </p>
      <div className="ms-auto flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={words.undo}
          disabled={!canUndo}
          onClick={undo}
          {...hint(`${words.undo} ${formatShortcut(["mod", "z"], apple, keys)}`)}
        >
          <Icon icon={ArrowCounterClockwise} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={words.redo}
          disabled={!canRedo}
          onClick={redo}
          {...hint(`${words.redo} ${formatShortcut(["mod", "shift", "z"], apple, keys)}`)}
        >
          <Icon icon={ArrowClockwise} />
        </Button>
        <Popover open={open && changes.length > 0} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button variant="ghost" size="sm" disabled={changes.length === 0}>
                {words.review}
              </Button>
            }
          />
          <PopoverContent
            title={words.whatChanges}
            side="top"
            align="end"
            width="lg"
            padding="none"
          >
            <ul className="m-0 max-h-96 list-none overflow-y-auto border-draft-border border-t p-0">
              {rows.map(({ item: each, leaving }) => (
                <li key={each.id} aria-hidden={leaving || undefined} className={folding(leaving)}>
                  <div className="min-h-0 overflow-hidden">
                    <div className="flex items-start gap-2 border-draft-border border-b py-2.5 ps-4 pe-2">
                      <div className="min-w-0 flex-1">
                        <div className="type-body-compact-01 font-medium text-draft-row-title">
                          {each.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 type-helper-01 tabular-nums">
                          <span className="text-draft-from">{each.from ?? words.notPlanned}</span>
                          <Icon icon={ArrowRight} size="sm" className="text-draft-arrow" />
                          <span className="sr-only">{words.to}</span>
                          <span className="font-medium text-draft-to">{each.to}</span>
                        </div>
                        {each.people && each.people.length > 0 && (
                          <div className="type-helper-01 text-draft-row-text">
                            {words.affects(each.people.join(", "))}
                          </div>
                        )}
                        {each.problem && (
                          <div className="flex items-center gap-1 type-helper-01 text-schedule-clash-text">
                            <Icon icon={Warning} size="sm" weight="fill" />
                            {each.problem}
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        iconOnly
                        aria-label={words.putBackNamed(each.title)}
                        onClick={() => plan.revert(each.id)}
                        {...hint(words.putBack)}
                      >
                        <Icon icon={ArrowUUpLeft} />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
        <ConfirmPopover
          title={words.discardTitle}
          description={words.discardText}
          confirmLabel={words.discard}
          side="top"
          onConfirm={plan.discard}
        >
          <Button variant="ghost" size="sm" disabled={plan.publishing}>
            {words.discard}
          </Button>
        </ConfirmPopover>
        <Button
          size="sm"
          className="ms-1"
          loading={plan.publishing}
          disabled={changes.length === 0}
          onClick={plan.publish}
        >
          {publishLabel ?? words.publish}
        </Button>
      </div>
    </section>
  );
}
