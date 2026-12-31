import { CaretLeft, CaretRight, Globe } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { hint } from "../lib/hint";
import { useWords } from "../lib/use-words";
import { LiveValue } from "../live-value/live-value";
import { SegmentedControl } from "../segmented-control/segmented-control";
import type { Clock } from "./clock";
import { scheduleWords } from "./words";

/** The words of the two arrows, for each way to step. */
const STEPS = {
  day: ["previousDay", "nextDay"],
  week: ["previousWeek", "nextWeek"],
  twoWeeks: ["previousTwoWeeks", "nextTwoWeeks"],
  month: ["previousMonth", "nextMonth"],
} as const;

export interface ScheduleToolbarProps {
  /** "December 21 to 27, 2026" */
  title: string;
  /** What the arrows go by; a number is that many days. Leave both out where people scroll. */
  step?: keyof typeof STEPS | number;
  onStep?: (by: -1 | 1) => void;
  /** Leave it out when everything is in sight. */
  onToday?: () => void;
  /** Today can be seen already. */
  atToday: boolean;
  views?: readonly { value: string; label: string }[];
  view?: string;
  onView?: (view: string) => void;
  clock: Clock;
  /** Writes the time zone beside the title. Leave it out where it stands somewhere else. */
  zoneAt?: number;
  children?: ReactNode;
  /** The main button, at the end of the line. */
  action?: ReactNode;
}

/** The line above every schedule: which days, which zoom, and whose clock it follows. */
export function ScheduleToolbar({
  title,
  step = "week",
  onStep,
  onToday,
  atToday,
  views,
  view,
  onView,
  clock,
  zoneAt,
  children,
  action,
}: ScheduleToolbarProps): ReactElement {
  const words = useWords("schedule", scheduleWords);
  const [previous, next] =
    typeof step === "number"
      ? [words.previousDays(step), words.nextDays(step)]
      : [words[STEPS[step][0]], words[STEPS[step][1]]];
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-3">
      <div className="flex items-center gap-1 empty:hidden">
        {onStep && (
          <>
            <Button
              variant="ghost"
              iconOnly
              aria-label={previous}
              onClick={() => onStep(-1)}
              {...hint(previous)}
            >
              <Icon icon={CaretLeft} />
            </Button>
            <Button
              variant="ghost"
              iconOnly
              aria-label={next}
              onClick={() => onStep(1)}
              {...hint(next)}
            >
              <Icon icon={CaretRight} />
            </Button>
          </>
        )}
      </div>
      {/* On a phone the title has a line of its own, and all buttons share the next one. */}
      <h3
        aria-live="polite"
        className="m-0 type-heading-compact-02 text-schedule-title max-md:order-first max-md:w-full"
      >
        <LiveValue value={title} />
      </h3>
      {onToday && (
        <Button variant="secondary" aria-current={atToday ? "date" : undefined} onClick={onToday}>
          {words.today}
        </Button>
      )}
      {zoneAt !== undefined && (
        <span className="flex items-center gap-1 type-helper-01 text-schedule-text">
          <Icon icon={Globe} size="sm" />
          {clock.zone(zoneAt)}
        </span>
      )}
      <div className="ms-auto flex flex-wrap items-center gap-2">
        {children}
        {views && views.length > 1 && (
          <SegmentedControl
            aria-label={words.view}
            options={views}
            value={view}
            onValueChange={(next) => onView?.(next)}
          />
        )}
        {action}
      </div>
    </div>
  );
}
