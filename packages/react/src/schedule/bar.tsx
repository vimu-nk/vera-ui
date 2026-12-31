import { Lock, Warning } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import type { Clock } from "./clock";
import { eventColors } from "./event-colors";
import { isAllDay, type ScheduleItem, type Span } from "./items";

/** How a bar looks: light while it is expected, solid once it happens. */
export const barLook = (item: Pick<ScheduleItem, "color" | "state">): string =>
  cn(
    "rounded-event border",
    eventColors[item.color ?? "blue"][item.state === "actual" ? "solid" : "light"],
  );

/** A short line in the color of an event, beside words that lie on the page. */
export const eventMark = (item: Pick<ScheduleItem, "color">): string =>
  cn(
    barLook({ color: item.color }),
    "w-[3px] shrink-0 rounded-full border-0 bg-current opacity-70",
  );

/** What a bar says inside. The words stay in sight while a long bar scrolls past the names. */
export function BarWords({
  item,
  span,
  clock,
  width,
  tall,
  inset,
  problem,
  stacked,
}: {
  item: ScheduleItem;
  span: Span;
  clock: Clock;
  width: number;
  /** There is room for a second line. */
  tall?: boolean;
  /** Where the words stop when they scroll, in pixels. */
  inset?: number;
  problem?: boolean;
  /** On a calendar, words start at the top. */
  stacked?: boolean;
}): ReactElement | null {
  const second = item.note ?? (isAllDay(item) ? undefined : clock.times(span.from, span.to));
  const short = width < 76;
  if (width < 18) return null;
  return (
    // The button around these words has them all in its own name, with the times and problems.
    <span
      aria-hidden
      className={cn(
        "flex h-full max-w-full min-w-0 gap-1 px-1.5 text-start",
        inset !== undefined && "sticky w-fit",
        stacked ? "items-start py-0.5" : "items-center",
      )}
      style={inset === undefined ? undefined : { left: inset + 2 }}
    >
      {short && width < 60 ? null : problem ? (
        <Icon icon={Warning} size="sm" weight="fill" className="shrink-0" />
      ) : item.locked ? (
        <Icon icon={Lock} size="sm" className="shrink-0" />
      ) : (
        item.icon && width > 44 && <Icon icon={item.icon} size="sm" className="shrink-0" />
      )}
      {width > 34 && (
        <span className="min-w-0">
          <span
            className={cn(
              "type-label-01 font-medium",
              // A short bar has more use for its whole title than for a second line.
              tall && short ? "line-clamp-2 [overflow-wrap:anywhere]" : "block truncate",
            )}
          >
            {item.title}
          </span>
          {tall && second && !short && (
            <span className="block truncate type-label-01 tabular-nums">{second}</span>
          )}
        </span>
      )}
    </span>
  );
}
