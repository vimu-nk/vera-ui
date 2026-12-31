import { useFormat } from "@vera-ui/react";
import {
  cn,
  type DateValue,
  plainSpaces,
  readDate,
  resolveLocale,
  toDay,
  useNow,
  useWords,
} from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useId } from "react";
import { lateness, momentOf } from "../lib/calls";
import { CallChip, CallNode } from "../lib/track";
import { containerTrackingWords, shippingWords } from "../words";

export interface TrackingStep {
  /** In Title Case: "Gate In". */
  title: string;
  /** Where it happens, or on which vessel: "Oakland, Gate 3". */
  place?: string;
  /** When it should happen. Without it nothing is called late. */
  planned?: DateValue;
  /** The latest estimate. */
  expected?: DateValue;
  /** When it really happened. */
  actual?: DateValue;
  /** Where the place is, "America/New_York": times are read on its clock. @default the app's */
  timeZone?: string;
}

export interface ContainerTrackingProps {
  /** Which container: "VERU 482910 6". */
  label: string;
  /** Where it is now, in one or two sentences: "At sea on Vera Horizon." */
  description?: ReactNode;
  /** In the order they happen, from the empty pickup to the pickup by the customer. */
  steps: readonly TrackingStep[];
  /** Hours that still count as on time. @default 2 */
  onTimeWithin?: number;
  /** From how many hours a delay is serious. @default 24 */
  lateFrom?: number;
  /** The moment shown as now: other years are written out. @default the current time */
  now?: DateValue;
  className?: string;
}

/**
 * One container from the empty pickup to the pickup by the customer. Each step has its time, and
 * says if that is planned, expected or what really happened. Late steps say by how much.
 */
export function ContainerTracking({
  label,
  description,
  steps,
  onTimeWithin = 2,
  lateFrom = 24,
  now: given,
  className,
}: ContainerTrackingProps): ReactElement {
  const words = useWords("containerTracking", containerTrackingWords);
  const common = useWords("shipping", shippingWords);
  const settings = useFormat();
  const locale = resolveLocale(settings.locale);
  const title = useId();
  const clock = useNow();
  const now = given === undefined ? clock : readDate(given).getTime();
  // Everything up to the last step that happened is done, also one that nobody reported.
  const done = steps.findLastIndex((step) => step.actual !== undefined);
  const written = (at: number, timeZone: string | undefined) =>
    plainSpaces(
      new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
        year:
          toDay(at, timeZone).slice(0, 4) === toDay(now, timeZone).slice(0, 4)
            ? undefined
            : "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone,
      }).format(at),
    );

  return (
    <section
      aria-labelledby={title}
      className={cn(
        "@container w-full min-w-0 rounded-schedule border border-schedule-border bg-schedule-background p-inset-lg text-schedule-title",
        className,
      )}
    >
      <h3 id={title} className="m-0 type-heading-compact-02 tabular-nums">
        {label}
      </h3>
      {description && <p className="m-0 pt-1.5 type-body-compact-01">{description}</p>}
      <ol
        aria-label={words.steps(label)}
        className="m-0 grid list-none grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 p-0 pt-4 type-body-compact-01 @lg:grid-cols-[auto_fit-content(40%)_minmax(0,1fr)_auto]"
      >
        {steps.map((step, i) => {
          const time = step.actual ?? step.expected ?? step.planned;
          const at = time === undefined ? null : momentOf(time);
          const kind =
            step.actual !== undefined
              ? words.actual
              : step.expected !== undefined
                ? words.expected
                : words.planned;
          const late =
            at === null || step.planned === undefined
              ? null
              : lateness(at - momentOf(step.planned), { onTimeWithin, lateFrom }, common);
          const state = i <= done ? "done" : i === done + 1 ? "next" : "later";
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: a step is known by its place, and names repeat
              key={`${i}-${step.title}`}
              aria-current={state === "next" ? "step" : undefined}
              className="relative col-span-full grid grid-cols-subgrid pb-4 last:pb-0"
            >
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute start-[11px] top-6 bottom-0 w-0.5",
                    i <= done ? "bg-interactive" : "bg-schedule-line-strong",
                  )}
                />
              )}
              <span aria-hidden="true" className="flex">
                <CallNode state={state} />
              </span>
              <span className="flex min-w-0 flex-col @lg:contents">
                <span
                  className={cn(
                    "pt-0.5 @lg:pe-6",
                    state === "later" ? "text-schedule-text" : "font-semibold",
                  )}
                >
                  {step.title}
                </span>
                <span className="text-schedule-text @lg:pt-0.5">{step.place}</span>
              </span>
              <span className="flex flex-col items-end pt-0.5 text-end tabular-nums">
                {at === null ? (
                  <span className="text-schedule-text">{words.noTime}</span>
                ) : (
                  <>
                    <time dateTime={new Date(at).toISOString()}>
                      {written(at, step.timeZone ?? settings.timeZone)}
                    </time>
                    {late && late.tone !== "good" ? (
                      <>
                        <span className="sr-only">{kind}</span>
                        <CallChip tone={late.tone}>{late.words}</CallChip>
                      </>
                    ) : (
                      <span className="type-label-01 text-schedule-text">{kind}</span>
                    )}
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ol>
      {steps.some((step) => step.timeZone) && (
        <p className="m-0 pt-4 type-helper-01 text-schedule-text">{words.localTimes}</p>
      )}
    </section>
  );
}
