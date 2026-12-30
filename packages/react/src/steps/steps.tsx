import { Check, WarningCircle } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { stepsWords } from "./words";

export interface StepItem {
  id: string;
  /** In Title Case: "Pay Details". */
  label: string;
  /** What the step is for, or once done, what was chosen: "Monthly, bank transfer". */
  description?: ReactNode;
  /** Something in it needs fixing. */
  error?: boolean;
  /** Can be left out. Says "Optional" while there is no description. */
  optional?: boolean;
}

export interface StepsProps {
  /** The steps, in order. */
  steps: readonly StepItem[];
  /** The `id` of the step on screen. Past the last one, use `complete`. */
  current: string;
  /** Every step is done. */
  complete?: boolean;
  /** Called when people choose a step. Leave out when they cannot jump between steps. */
  onStepSelect?: (id: string) => void;
  /** Which steps can be chosen: those already done, or any. @default "done" */
  selectable?: "done" | "any";
  /** vertical suits a side column or a timeline of tasks. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** Names it for screen readers: "New Employee Steps". */
  "aria-label": string;
  className?: string;
}

type Status = "done" | "current" | "todo";

/**
 * Where people are in a task with several parts, and what is left. Each step is a line that
 * fills as it is finished, with what was chosen underneath. On phones it is one line of
 * segments with "Step 2 of 4".
 */
export function Steps({
  steps,
  current,
  complete = false,
  onStepSelect,
  selectable = "done",
  orientation = "horizontal",
  className,
  "aria-label": label,
}: StepsProps): ReactElement {
  const words = useWords("steps", stepsWords);
  const at = complete ? steps.length : steps.findIndex((step) => step.id === current);
  const statusOf = (index: number): Status =>
    index < at ? "done" : index === at ? "current" : "todo";
  const vertical = orientation === "vertical";
  const now = steps[Math.min(at, steps.length - 1)];

  return (
    <div className={className}>
      {!vertical && (
        <div className="md:hidden">
          <div aria-hidden="true" className="flex gap-1">
            {steps.map((step, index) => (
              <Line key={step.id} status={statusOf(index)} error={step.error} />
            ))}
          </div>
          <p className="mt-2 flex items-baseline justify-between gap-3 type-body-compact-01">
            <span className="min-w-0 truncate font-medium text-steps-label-current">
              {complete ? words.allDone : now?.label}
            </span>
            <span className="shrink-0 type-label-01 text-steps-description tabular-nums">
              {complete
                ? words.doneOf(steps.length, steps.length)
                : words.place(at + 1, steps.length)}
            </span>
          </p>
        </div>
      )}
      <ol
        aria-label={label}
        className={cn(vertical ? "flex flex-col gap-1" : "flex gap-1.5 max-md:hidden")}
      >
        {steps.map((step, index) => {
          const status = statusOf(index);
          const canChoose =
            onStepSelect && status !== "current" && (selectable === "any" || status === "done");
          const inside = (
            <>
              <Line status={status} error={step.error} vertical={vertical} />
              <span className={cn("flex min-w-0 gap-2", vertical ? "py-1" : "pt-2 pe-2")}>
                <StepIcon status={status} error={step.error} number={index + 1} />
                <span className="flex min-w-0 flex-col text-start">
                  <span
                    className={cn(
                      "type-body-compact-01 transition-colors duration-moderate-01",
                      status === "current" && "font-medium",
                      step.error
                        ? "text-steps-label-error"
                        : status === "todo"
                          ? "text-steps-label"
                          : "text-steps-label-current",
                      canChoose && "group-hover/step:underline underline-offset-2",
                    )}
                  >
                    {step.label}
                    <span className="sr-only">
                      {step.error
                        ? words.needsFixing
                        : status === "done"
                          ? words.done
                          : status === "todo"
                            ? words.notStarted
                            : ""}
                    </span>
                  </span>
                  {(step.description || step.optional) && (
                    <span className="type-helper-01 text-steps-description">
                      {step.description ?? words.optional}
                    </span>
                  )}
                </span>
              </span>
            </>
          );
          const box = cn(
            "group/step flex w-full rounded-control text-start",
            vertical ? "gap-3" : "flex-col",
          );
          return (
            <li
              key={step.id}
              aria-current={status === "current" ? "step" : undefined}
              className={cn("flex min-w-0", !vertical && "flex-1")}
            >
              {canChoose ? (
                <button
                  type="button"
                  onClick={() => onStepSelect(step.id)}
                  className={cn(
                    box,
                    "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  )}
                >
                  {inside}
                </button>
              ) : (
                <div className={box}>{inside}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The line a step fills: empty, half for the step on screen, full when done. */
function Line({
  status,
  error,
  vertical = false,
}: {
  status: Status;
  error?: boolean;
  vertical?: boolean;
}) {
  const scale = status === "done" ? "1" : status === "current" ? "0.5" : "0";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-full bg-steps-track",
        vertical ? "w-[3px] self-stretch" : "h-[3px] w-full max-md:flex-1",
      )}
    >
      <span
        className={cn(
          "absolute inset-0 rounded-full transition-[scale,background-color] duration-slow-01 ease-productive-standard reduced-motion:transition-none",
          vertical ? "origin-top" : "origin-left",
          error ? "bg-steps-error" : "bg-steps-done",
        )}
        style={{ scale: vertical ? `1 ${error ? 1 : scale}` : `${error ? 1 : scale} 1` }}
      />
    </span>
  );
}

function StepIcon({ status, error, number }: { status: Status; error?: boolean; number: number }) {
  // As high as a line of the name beside it.
  const base = "flex h-lh w-5 shrink-0 items-center justify-center type-body-compact-01";
  if (error) {
    return (
      <span aria-hidden="true" className={cn(base, "text-steps-error")}>
        <Icon icon={WarningCircle} size="sm" weight="fill" />
      </span>
    );
  }
  if (status === "done") {
    return (
      <span
        aria-hidden="true"
        className={cn(base, "animate-pop text-steps-icon-done reduced-motion:animate-none")}
      >
        <Icon icon={Check} size="sm" weight="bold" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(base, status === "current" ? "text-steps-icon-done" : "text-steps-label")}
    >
      <span className={cn("type-code-01 tabular-nums", status === "current" && "font-medium")}>
        {number}
      </span>
    </span>
  );
}
