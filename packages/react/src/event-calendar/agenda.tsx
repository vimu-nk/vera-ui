import { CaretRight } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { eventMark } from "../schedule/bar";
import { eachDay, isAllDay, type ScheduleItem, spanOf } from "../schedule/items";
import { addDays, atHour } from "../schedule/time-scale";
import type { Desk } from "./desk";
import { eventCalendarWords } from "./words";

/** Events as rows: the time first, then what it is. */
export function AgendaRows<Item extends ScheduleItem>({
  items,
  desk,
  marker,
  quiet,
}: {
  items: readonly Item[];
  desk: Desk<Item>;
  /** Draws the present between what has been and what is still to come. */
  marker?: boolean;
  /** Without an outline, inside a popover. */
  quiet?: boolean;
}): ReactElement {
  const { clock, now } = desk;
  const words = useWords("eventCalendar", eventCalendarWords);
  const rows = [...items].sort((a, b) => {
    const x = spanOf(a, clock.timeZone);
    const y = spanOf(b, clock.timeZone);
    return Number(isAllDay(b)) - Number(isAllDay(a)) || x.from - y.from;
  });
  const next = marker
    ? rows.findIndex((item) => !isAllDay(item) && spanOf(item, clock.timeZone).from > now)
    : -2;
  const line = (
    <li key="now" aria-hidden className="relative flex h-0 items-center">
      <span className="h-px w-full bg-schedule-now" />
      <span className="absolute left-2 flex h-5 items-center rounded-[3px] border border-schedule-now bg-schedule-background px-1 type-label-01 font-medium text-schedule-title tabular-nums">
        {clock.time(now)}
      </span>
    </li>
  );
  return (
    <ul
      className={cn(
        "m-0 flex list-none flex-col divide-y divide-schedule-line p-0",
        quiet
          ? "border-schedule-line border-t pb-1"
          : "rounded-schedule border border-schedule-border bg-schedule-background",
      )}
    >
      {rows.flatMap((item, i) => {
        const span = spanOf(item, clock.timeZone);
        const over = !isAllDay(item) && span.to < now;
        const row = (
          <li key={item.id}>
            <button
              type="button"
              data-item={item.id}
              aria-haspopup="dialog"
              onClick={() => desk.onOpen(item.id)}
              className="flex w-full cursor-pointer items-center gap-3 bg-transparent px-3 py-2.5 text-start outline-none hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
            >
              <span className="min-w-14 shrink-0 whitespace-nowrap type-label-01 text-schedule-text tabular-nums">
                {isAllDay(item) ? (
                  words.allDay
                ) : (
                  <>
                    <span className={cn("block", !over && "font-medium text-schedule-title")}>
                      {clock.time(span.from)}
                    </span>
                    {clock.time(span.to)}
                  </>
                )}
              </span>
              <span aria-hidden className={cn(eventMark(item), "self-stretch")} />
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate type-body-compact-01",
                    over ? "text-schedule-text" : "font-medium text-schedule-title",
                  )}
                >
                  {item.title}
                </span>
                {item.note && (
                  <span className="block truncate type-helper-01 text-schedule-text">
                    {item.note}
                  </span>
                )}
              </span>
              <Icon icon={CaretRight} size="sm" className="text-schedule-text" />
            </button>
          </li>
        );
        return i === next ? [line, row] : [row];
      })}
      {next === -1 && rows.length > 0 && line}
    </ul>
  );
}

/** Day after day as a list, without the empty ones. This is what a phone shows. */
export function Agenda<Item extends ScheduleItem>({
  first,
  last,
  desk,
}: {
  first: string;
  last: string;
  desk: Desk<Item>;
}): ReactElement {
  const { clock, today } = desk;
  const words = useWords("eventCalendar", eventCalendarWords);
  const zone = clock.timeZone;
  const days = eachDay(first, last)
    .map((day) => {
      const from = atHour(day, 0, zone);
      const to = atHour(day, 24, zone);
      return {
        day,
        items: desk.items.filter((item) => {
          const span = spanOf(item, zone);
          return span.from < to && span.to > from;
        }),
      };
    })
    .filter(({ day, items }) => items.length > 0 || day === today);
  if (days.every((each) => each.items.length === 0))
    return (
      <EmptyState size="sm" title={words.empty} headingLevel={4}>
        {words.emptyText}
      </EmptyState>
    );
  return (
    <div className="flex flex-col gap-4">
      {days.map(({ day, items }) => (
        <section key={day} aria-label={clock.longDay(day)}>
          <h4 className="m-0 mb-1.5 type-heading-compact-01 text-schedule-title">
            {day === today
              ? words.today(clock.longDay(day))
              : day === addDays(today, 1)
                ? words.tomorrow(clock.longDay(day))
                : clock.longDay(day)}
          </h4>
          {items.length > 0 ? (
            <AgendaRows items={items} desk={desk} marker={day === today} />
          ) : (
            <p className="m-0 type-body-compact-01 text-schedule-text">{words.nothingToday}</p>
          )}
        </section>
      ))}
    </div>
  );
}
