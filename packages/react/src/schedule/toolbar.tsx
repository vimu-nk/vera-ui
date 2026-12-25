import { CaretLeft, CaretRight, Globe } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { hint } from "../lib/hint";
import { LiveValue } from "../live-value/live-value";
import { SegmentedControl } from "../segmented-control/segmented-control";
import type { Clock } from "./clock";

export interface ScheduleToolbarProps {
  /** "December 21 to 27, 2026" */
  title: string;
  /** "Week", for the names of the arrows. Leave both out where people scroll instead. */
  step?: string;
  onStep?: (by: -1 | 1) => void;
  /** Leave it out when everything is in sight. */
  onToday?: () => void;
  /** Today can be seen already. */
  atToday: boolean;
  views?: readonly { value: string; label: string }[];
  view?: string;
  onView?: (view: string) => void;
  clock: Clock;
  zoneAt: number;
  children?: ReactNode;
}

/** The line above every schedule: which days, which zoom, and whose clock it follows. */
export function ScheduleToolbar({
  title,
  step,
  onStep,
  onToday,
  atToday,
  views,
  view,
  onView,
  clock,
  zoneAt,
  children,
}: ScheduleToolbarProps): ReactElement {
  const zone = clock.zone(zoneAt);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-3">
      <div className="flex items-center gap-1 empty:hidden">
        {onStep && (
          <>
            <Button
              variant="ghost"
              iconOnly
              aria-label={`Previous ${step}`}
              onClick={() => onStep(-1)}
              {...hint(`Previous ${step}`)}
            >
              <Icon icon={CaretLeft} />
            </Button>
            <Button
              variant="ghost"
              iconOnly
              aria-label={`Next ${step}`}
              onClick={() => onStep(1)}
              {...hint(`Next ${step}`)}
            >
              <Icon icon={CaretRight} />
            </Button>
          </>
        )}
        {onToday && (
          <Button variant="secondary" disabled={atToday} onClick={onToday}>
            Today
          </Button>
        )}
      </div>
      <h3 aria-live="polite" className="m-0 type-heading-compact-02 text-schedule-title">
        <LiveValue value={title} />
      </h3>
      <span className="flex items-center gap-1 type-helper-01 text-schedule-text">
        <Icon icon={Globe} size="sm" />
        {zone}
      </span>
      <div className="ms-auto flex flex-wrap items-center gap-2">
        {children}
        {views && views.length > 1 && (
          <SegmentedControl
            aria-label="View"
            options={views}
            value={view}
            onValueChange={(next) => onView?.(next)}
          />
        )}
      </div>
    </div>
  );
}
