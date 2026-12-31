import { type PointerEvent, type ReactElement, useRef } from "react";
import { cn } from "../lib/cn";
import { daysBetween, toDay } from "../lib/time";
import { useWords } from "../lib/use-words";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { BarWords, barLook, eventMark } from "../schedule/bar";
import { type Point, trackDrag } from "../schedule/drag";
import { eachDay, type ScheduleItem, spanOf, toLanes } from "../schedule/items";
import { PlaceProblem } from "../schedule/problem";
import { addDays, atHour, shiftDays, weekdayOf } from "../schedule/time-scale";
import { AgendaRows } from "./agenda";
import { type Desk, isLong } from "./desk";
import { EventButton } from "./event-button";
import { eventCalendarWords } from "./words";

const HEAD = 32;
const LINE = 22;
/** A quiet week is this high, and a busy one grows. */
const QUIET = 76;

/** A month of weeks. What does not fit in a day waits behind a button that says how much. */
export function MonthGrid<Item extends ScheduleItem>({
  first,
  last,
  month,
  lines,
  desk,
  onDay,
}: {
  first: string;
  last: string;
  /** "2026-12" */
  month: string;
  /** How many events fit in a day. */
  lines: number;
  desk: Desk<Item>;
  onDay: (day: string) => void;
}): ReactElement {
  const { clock, held, today } = desk;
  const words = useWords("eventCalendar", eventCalendarWords);
  const zone = clock.timeZone;
  const box = useRef<HTMLDivElement>(null);
  const days = eachDay(first, last);
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));

  const dayAt = (at: Point) => {
    const area = box.current?.getBoundingClientRect();
    if (!area) return 0;
    const col = Math.max(0, Math.min(6, Math.floor(((at.x - area.left) / area.width) * 7)));
    // Weeks are as high as what is in them.
    const row = [...(box.current?.children ?? [])].findIndex(
      (week) => at.y < week.getBoundingClientRect().bottom,
    );
    return (row < 0 ? weeks.length - 1 : row) * 7 + col;
  };
  const grab = (event: PointerEvent, item: Item, how: "move" | "start" | "end") => {
    const span = spanOf(item, zone);
    const start = dayAt({ x: event.clientX, y: event.clientY });
    trackDrag(event, {
      onStart: () => {},
      onMove: (at) => {
        const by = dayAt(at) - start;
        const from = how === "end" ? span.from : shiftDays(span.from, by, zone);
        const to = how === "start" ? span.to : shiftDays(span.to, by, zone);
        if (to > from) desk.take({ how, item, span: { from, to }, allDay: isLong(item, clock) });
      },
      onEnd: (dropped) => (dropped ? desk.drop() : desk.take(null)),
    });
  };
  const draw = (event: PointerEvent) => {
    if (!desk.canCreate || (event.target as HTMLElement).closest("button")) return;
    const start = dayAt({ x: event.clientX, y: event.clientY });
    trackDrag(event, {
      onStart: () => {},
      onMove: (at) => {
        const [a = 0, b = 0] = [start, dayAt(at)].sort((x, y) => x - y);
        desk.take({
          how: "create",
          item: null,
          allDay: true,
          span: {
            from: atHour(days[a] as string, 0, zone),
            to: atHour(days[b] as string, 24, zone),
          },
        });
      },
      onEnd: (dropped) => (dropped ? desk.drop() : desk.take(null)),
    });
  };

  const heldFirst = held && toDay(held.span.from, zone);
  const heldLast = held && toDay(held.span.to - 1, zone);

  return (
    <div className="@container overflow-hidden rounded-schedule border border-schedule-border bg-schedule-background">
      <div className="grid grid-cols-7 border-schedule-line border-b">
        {weeks[0]?.map((day) => (
          <div
            key={day}
            className={cn(
              "px-2.5 py-2 type-label-01",
              today >= first && today <= last && weekdayOf(day) === weekdayOf(today)
                ? "font-semibold text-schedule-title"
                : "font-medium text-schedule-text",
            )}
          >
            {clock.weekday(day)}
          </div>
        ))}
      </div>
      <div ref={box} onPointerDown={draw} className={cn("grid", desk.canCreate && "cursor-cell")}>
        {weeks.map((week) => {
          const start = week[0] as string;
          const end = week[6] as string;
          const from = atHour(start, 0, zone);
          const to = atHour(end, 24, zone);
          const mine = desk.items.filter((item) => {
            const span = spanOf(item, zone);
            return span.from < to && span.to > from;
          });
          // Long ones first, so they keep one line across the week.
          const placed = [
            ...mine.filter((item) => isLong(item, clock)),
            ...mine.filter((item) => !isLong(item, clock)),
          ];
          const cols = (item: Item) => {
            const span = spanOf(item, zone);
            const a = Math.max(0, daysBetween(start, toDay(span.from, zone)));
            const b = Math.min(6, daysBetween(start, toDay(span.to - 1, zone)));
            return { from: a, to: b + 1 };
          };
          const long = toLanes(
            placed.filter((item) => isLong(item, clock)),
            cols,
          );
          const taken = week.map(() => new Set<number>());
          const at = new Map<string, number>();
          for (const { item, lane, span } of long.placed) {
            at.set(item.id, lane);
            for (let i = span.from; i < span.to; i += 1) taken[i]?.add(lane);
          }
          for (const item of placed.sort((a, b) => spanOf(a, zone).from - spanOf(b, zone).from)) {
            if (at.has(item.id)) continue;
            const col = cols(item).from;
            let lane = 0;
            while (taken[col]?.has(lane)) lane += 1;
            taken[col]?.add(lane);
            at.set(item.id, lane);
          }
          /** A day that is too full gives its last line to the button. */
          const room = (col: number) =>
            Math.max(-1, ...(taken[col] ?? [])) >= lines ? lines - 1 : lines;
          const deepest = Math.max(-1, ...taken.flatMap((lanes) => [...lanes]));
          return (
            <div
              key={start}
              className="relative grid grid-cols-7 border-schedule-line border-b last:border-b-0"
              style={{ height: Math.max(QUIET, HEAD + Math.min(lines, deepest + 1) * LINE + 6) }}
            >
              {week.map((day, col) => {
                const inMonth = day.startsWith(month);
                const within =
                  heldFirst && heldLast && day >= heldFirst && day <= heldLast && Boolean(held);
                const all = mine.filter((item) => {
                  const span = cols(item);
                  return span.from <= col && span.to > col;
                });
                const hidden = all.filter((item) => (at.get(item.id) ?? 0) >= room(col));
                return (
                  <div
                    key={day}
                    className={cn(
                      "relative border-schedule-line border-s first:border-s-0",
                      !inMonth
                        ? "bg-schedule-closed"
                        : day === today
                          ? "bg-schedule-slot/50"
                          : desk.dayOff(day) && "bg-schedule-closed/50",
                      within && "bg-schedule-slot",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onDay(day)}
                      className={cn(
                        "relative mt-1 ms-1 inline-flex h-6 min-w-6 cursor-pointer items-center rounded-full bg-transparent px-1.5 tabular-nums outline-none hover:underline focus-visible:outline-2 focus-visible:outline-focus",
                        day === today
                          ? "justify-center bg-schedule-today type-body-compact-01 font-semibold text-schedule-today-text"
                          : inMonth
                            ? "type-body-compact-01 font-semibold text-schedule-title"
                            : "type-label-01 font-normal text-schedule-text",
                      )}
                    >
                      <span className="sr-only">{words.openDay(clock.longDay(day))}</span>
                      <span aria-hidden>
                        {day.endsWith("-01") ? clock.shortDay(day) : Number(day.slice(8))}
                      </span>
                    </button>
                    {hidden.length > 0 && (
                      <Popover>
                        <PopoverTrigger
                          render={
                            <button
                              type="button"
                              aria-label={words.moreOn(hidden.length, clock.longDay(day))}
                              className="absolute inset-x-1 z-[2] cursor-pointer truncate rounded-event bg-transparent px-1.5 text-start type-label-01 font-medium text-schedule-text outline-none hover:bg-schedule-background-hover focus-visible:outline-2 focus-visible:outline-focus"
                              style={{ top: HEAD + (lines - 1) * LINE, height: LINE - 2 }}
                            >
                              {words.more(hidden.length)}
                            </button>
                          }
                        />
                        <PopoverContent title={clock.longDay(day)} width="md" padding="none">
                          <AgendaRows items={all} desk={desk} quiet />
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                );
              })}
              {placed.map((item) => {
                const span = cols(item);
                const lane = at.get(item.id) ?? 0;
                let shown = true;
                for (let i = span.from; i < span.to; i += 1) if (lane >= room(i)) shown = false;
                if (!shown) return null;
                const filled = isLong(item, clock);
                const whole = spanOf(item, zone);
                const over = whole.to <= desk.now;
                return (
                  <EventButton
                    key={item.id}
                    item={item}
                    desk={desk}
                    grab={(event, how) => grab(event, item, how)}
                    plain={!filled}
                    ends={filled ? "across" : undefined}
                    className="absolute z-[1]"
                    style={{
                      left: `calc(${(span.from / 7) * 100}% + 3px)`,
                      width: `calc(${((span.to - span.from) / 7) * 100}% - 6px)`,
                      top: HEAD + lane * LINE,
                      height: LINE - 2,
                    }}
                  >
                    {filled ? (
                      // What has started is solid with white words, which would get too faint.
                      <span
                        className={cn(
                          "block h-full",
                          over && item.state !== "actual" && "opacity-80",
                        )}
                      >
                        <BarWords
                          item={{ ...item, note: undefined }}
                          span={whole}
                          clock={clock}
                          width={200}
                        />
                      </span>
                    ) : (
                      <span aria-hidden className="flex items-center gap-1.5 px-1 type-label-01">
                        <span className={cn(eventMark(item), "h-3.5", over && "opacity-50")} />
                        <span className="shrink-0 whitespace-nowrap text-schedule-text tabular-nums @max-5xl:hidden">
                          {clock.mark(whole.from)}
                        </span>
                        <span className={cn("truncate font-medium", over && "text-schedule-text")}>
                          {item.title}
                        </span>
                      </span>
                    )}
                  </EventButton>
                );
              })}
              {held && heldFirst && heldFirst >= start && heldFirst <= end && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute z-20 flex flex-col items-start gap-1"
                  style={{
                    left: `calc(${(daysBetween(start, heldFirst) / 7) * 100}% + 3px)`,
                    top: HEAD,
                  }}
                >
                  {held.item && (
                    <span
                      className={cn(
                        barLook(held.item),
                        "max-w-40 truncate px-1.5 type-label-01 font-medium leading-5 shadow-dragged ring-2 ring-event-ring",
                      )}
                    >
                      {held.item.title}
                    </span>
                  )}
                  {held.verdict.words.length > 0 && (
                    <PlaceProblem
                      words={held.verdict.words}
                      blocked={held.verdict.blocked}
                      className="whitespace-nowrap shadow-overlay"
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <span className="sr-only">
        {words.events(clock.month(addDays(first, 10)), desk.items.length)}
      </span>
    </div>
  );
}
