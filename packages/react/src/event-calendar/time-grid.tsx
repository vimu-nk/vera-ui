import { type PointerEvent, type ReactElement, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { quietScrollbar } from "../lib/scroll-focus";
import { toDay } from "../lib/time";
import { useWords } from "../lib/use-words";
import { BarWords, barLook } from "../schedule/bar";
import { type Point, trackDrag } from "../schedule/drag";
import { type ScheduleItem, type Span, spanOf, toLanes } from "../schedule/items";
import { PlaceProblem } from "../schedule/problem";
import { addDays, atHour, MINUTE, shiftDays } from "../schedule/time-scale";
import { openOn, toHours } from "../working-hours/hours";
import { type Desk, isLong } from "./desk";
import { EventButton } from "./event-button";
import { eventCalendarWords } from "./words";

const GUTTER = 68;
const HOUR = 48;
const LINE = 24;

/** Days side by side with the hours down the side. Places follow the clock on the wall. */
export function TimeGrid<Item extends ScheduleItem>({
  days,
  desk,
  hours,
  width,
  maxHeight,
}: {
  days: readonly string[];
  desk: Desk<Item>;
  hours: readonly [number, number];
  width: number;
  maxHeight: number | string;
}): ReactElement {
  const { clock, held, today, now } = desk;
  const words = useWords("eventCalendar", eventCalendarWords);
  const zone = clock.timeZone;
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  /** The room that a scrollbar takes, or the days would need one to the side as well. */
  const [bar, setBar] = useState(0);
  useLayoutEffect(() => {
    if (box.current) setBar(box.current.offsetWidth - box.current.clientWidth - 2);
  });
  const column = Math.max((width - GUTTER - 2 - bar) / days.length, days.length > 1 ? 92 : 0);
  const wide = column * days.length;
  const [first, last] = hours;
  const tall = (last - first) * HOUR;
  const firstDay = days[0] as string;
  const lastDay = days[days.length - 1] as string;

  /** Hours after midnight on the wall, 24 at the end of the day. */
  const wall = (at: number, day: string) => {
    if (at >= atHour(day, 24, zone)) return 24;
    if (at <= atHour(day, 0, zone)) return 0;
    const [h = 0, m = 0] = new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: zone,
    })
      .format(at)
      .split(":")
      .map(Number);
    return h + m / 60;
  };
  const y = (hour: number) => (Math.max(first, Math.min(last, hour)) - first) * HOUR;
  /** The part of a span on one day. */
  const part = (span: Span, day: string) => {
    if (span.to <= atHour(day, 0, zone) || span.from >= atHour(day, 24, zone)) return null;
    const top = y(wall(span.from, day));
    const bottom = y(wall(span.to, day));
    return bottom <= top && (wall(span.from, day) >= last || wall(span.to, day) <= first)
      ? null
      : { top, height: Math.max(18, bottom - top) };
  };

  const timed = desk.items.filter((item) => !isLong(item, clock));
  const long = desk.items.filter((item) => {
    if (!isLong(item, clock)) return false;
    const span = spanOf(item, zone);
    return span.from < atHour(lastDay, 24, zone) && span.to > atHour(firstDay, 0, zone);
  });
  const indexOf = (at: number) => {
    const day = toDay(at, zone);
    if (day < firstDay) return 0;
    const index = days.indexOf(day);
    return index < 0 ? days.length - 1 : index;
  };
  const longLanes = toLanes(long, (item) => {
    const span = spanOf(item, zone);
    return { from: indexOf(span.from), to: indexOf(span.to - 1) + 1 };
  });
  const longHeight = long.length > 0 ? longLanes.lanes * (LINE + 2) + 6 : 0;

  // Opens at the start of the working day, or around now.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only when other days are shown
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const at = days.includes(today) ? Math.max(first, wall(Date.now(), today) - 3) : 7.5;
    el.scrollTop = Math.max(0, (at - first) * HOUR);
  }, [firstDay, days.length]);

  const pointAt = (at: Point) => {
    const area = body.current?.getBoundingClientRect();
    const col = Math.floor((at.x - (area?.left ?? 0)) / column);
    return {
      day: Math.max(0, Math.min(days.length - 1, col)),
      hour: first + (at.y - (area?.top ?? 0)) / HOUR,
    };
  };
  const step = desk.snap / 60;
  const round = (hour: number) => Math.round(hour / step) * step;

  const grab = (event: PointerEvent, item: Item, how: "move" | "start" | "end") => {
    const span = spanOf(item, zone);
    const start = pointAt({ x: event.clientX, y: event.clientY });
    const allDay = isLong(item, clock);
    const startDay = toDay(span.from, zone);
    const startHour = wall(span.from, startDay);
    trackDrag(event, {
      scrolls: () => [box.current],
      onStart: () => {},
      onMove: (at) => {
        const to = pointAt(at);
        const by = to.day - start.day;
        let next: Span;
        if (allDay) {
          const from = how === "end" ? span.from : shiftDays(span.from, by, zone);
          const end = how === "start" ? span.to : shiftDays(span.to, by, zone);
          if (end <= from) return;
          next = { from, to: end };
        } else if (how === "move") {
          const hour = Math.max(0, Math.min(24 - step, round(startHour + to.hour - start.hour)));
          const from = atHour(addDays(startDay, by), hour, zone);
          next = { from, to: from + (span.to - span.from) };
        } else {
          const day = how === "end" ? toDay(span.to - 1, zone) : startDay;
          const edge = atHour(day, Math.max(0, Math.min(24, round(to.hour))), zone);
          next =
            how === "end"
              ? { from: span.from, to: Math.max(edge, span.from + desk.snap * MINUTE) }
              : { from: Math.min(edge, span.to - desk.snap * MINUTE), to: span.to };
        }
        desk.take({ how, item, span: next, allDay });
      },
      onEnd: (dropped) => (dropped ? desk.drop() : desk.take(null)),
    });
  };
  const draw = (event: PointerEvent) => {
    if (!desk.canCreate || (event.target as HTMLElement).closest("button")) return;
    const start = pointAt({ x: event.clientX, y: event.clientY });
    const day = days[start.day] as string;
    const anchor = Math.floor(start.hour / step) * step;
    trackDrag(event, {
      scrolls: () => [box.current],
      onStart: () => {},
      onMove: (at) => {
        const hour = Math.max(0, Math.min(24, round(pointAt(at).hour)));
        desk.take({
          how: "create",
          item: null,
          allDay: false,
          span:
            hour > anchor
              ? { from: atHour(day, anchor, zone), to: atHour(day, hour, zone) }
              : { from: atHour(day, hour, zone), to: atHour(day, anchor + step, zone) },
        });
      },
      onEnd: (dropped) => (dropped ? desk.drop() : desk.take(null)),
    });
  };

  const nowAt = days.includes(today) ? wall(now, today) : null;
  const nowSeen = nowAt !== null && nowAt >= first && nowAt <= last;
  const heldDay = held && !held.allDay ? toDay(held.span.from, zone) : null;
  const flag = heldDay && held ? y(wall(held.span.from, heldDay)) : null;

  return (
    <div
      ref={box}
      className={cn(
        "relative isolate overflow-auto rounded-schedule border border-schedule-border bg-schedule-background",
        quietScrollbar,
      )}
      style={{ maxHeight }}
    >
      <div
        className="sticky top-0 z-30 border-schedule-line-strong border-b bg-schedule-background"
        style={{ width: GUTTER + wide }}
      >
        <div className="flex">
          <div
            className="sticky left-0 z-10 shrink-0 bg-schedule-background"
            style={{ width: GUTTER }}
          />
          {days.map((day) => (
            <div
              key={day}
              className={cn(
                "flex h-9 items-center gap-1.5 border-schedule-line border-s px-2 type-body-compact-01",
                day === today ? "font-semibold text-schedule-title" : "text-schedule-text",
              )}
              style={{ width: column }}
            >
              {days.length === 1 ? (
                clock.longDay(day)
              ) : (
                <>
                  {clock.weekday(day)}
                  <span
                    className={cn(
                      "tabular-nums",
                      day === today &&
                        "rounded-full bg-schedule-today px-1.5 leading-6 text-schedule-today-text",
                    )}
                  >
                    {Number(day.slice(8))}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
        {(longHeight > 0 || held?.allDay) && (
          <div className="flex border-schedule-line border-t">
            <div
              className="sticky left-0 z-10 shrink-0 bg-schedule-background px-2 pt-1.5 type-label-01 text-schedule-text"
              style={{ width: GUTTER }}
            >
              {words.allDay}
            </div>
            <div
              className="relative border-schedule-line border-s"
              style={{ width: wide, height: longHeight || LINE + 8 }}
            >
              {longLanes.placed.map(({ item, lane, span }) => (
                <EventButton
                  key={item.id}
                  item={item}
                  desk={desk}
                  grab={(event, how) => grab(event, item, how)}
                  ends="across"
                  className="absolute"
                  style={{
                    left: span.from * column + 2,
                    width: (span.to - span.from) * column - 5,
                    top: 4 + lane * (LINE + 2),
                    height: LINE,
                  }}
                >
                  <BarWords
                    item={{ ...item, note: undefined }}
                    span={spanOf(item, zone)}
                    clock={clock}
                    width={(span.to - span.from) * column}
                  />
                </EventButton>
              ))}
              {held?.allDay && held.item && (
                <div
                  aria-hidden
                  className={cn(
                    barLook(held.item),
                    "pointer-events-none absolute z-20 truncate px-1.5 type-label-01 font-medium leading-6 shadow-dragged ring-2 ring-event-ring transition-[left,width] duration-fast-01",
                  )}
                  style={{
                    left: indexOf(held.span.from) * column + 2,
                    width: (indexOf(held.span.to - 1) - indexOf(held.span.from) + 1) * column - 5,
                    top:
                      4 +
                      (longLanes.placed.find((each) => each.item.id === held.item?.id)?.lane ?? 0) *
                        (LINE + 2),
                    height: LINE,
                  }}
                >
                  {held.item.title}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="relative" style={{ height: tall, width: GUTTER + wide }}>
        <div
          className="pointer-events-none sticky left-0 z-20 h-full bg-schedule-background"
          style={{ width: GUTTER }}
        >
          {Array.from({ length: last - first }, (_, i) => first + i)
            .slice(1)
            .map((hour) => (
              <span
                key={hour}
                className="absolute right-0 flex w-full -translate-y-1/2 items-center justify-end gap-1 type-label-01 text-schedule-text tabular-nums"
                style={{ top: (hour - first) * HOUR }}
              >
                {!(nowSeen && Math.abs((nowAt ?? 0) - hour) < 0.35) &&
                  clock.mark(atHour("2026-01-15", hour, zone))}
                <span aria-hidden className="h-px w-1.5 bg-schedule-notch" />
              </span>
            ))}
          {nowSeen && (
            <span
              aria-hidden
              className="absolute right-1 flex h-5 -translate-y-1/2 items-center rounded-[3px] bg-schedule-now px-1 type-label-01 font-semibold whitespace-nowrap text-schedule-background tabular-nums"
              style={{ top: y(nowAt ?? 0) }}
            >
              {clock.time(now)}
            </span>
          )}
          {flag !== null && held && (
            <span
              aria-hidden
              className="absolute right-1 z-10 flex h-5 -translate-y-1/2 items-center rounded-[3px] bg-tooltip-background px-1 type-label-01 text-tooltip-text tabular-nums transition-[top] duration-fast-01"
              style={{ top: flag }}
            >
              {clock.time(held.span.from)}
            </span>
          )}
        </div>
        <div
          ref={body}
          onPointerDown={draw}
          className={cn("absolute inset-y-0", desk.canCreate && "cursor-cell")}
          style={{ left: GUTTER, width: wide }}
        >
          {days.map((day, i) => {
            const open = desk.hours && openOn(desk.hours, day).times;
            const edges = open
              ? [...open]
                  .map((time) => [toHours(time.from), toHours(time.to) || 24] as const)
                  .sort((a, b) => a[0] - b[0])
              : [];
            const shut: [number, number][] = [];
            let edge = first;
            for (const [from, to] of edges) {
              if (from > edge) shut.push([edge, from]);
              edge = Math.max(edge, to);
            }
            if (open && edge < last) shut.push([edge, last]);
            const lanes = toLanes(
              timed.filter((item) => part(spanOf(item, zone), day)),
              (item) => spanOf(item, zone),
            ).placed;
            const ghost = held && !held.allDay ? part(held.span, day) : null;
            return (
              <div
                key={day}
                className={cn(
                  "absolute inset-y-0 border-schedule-line border-s",
                  day === today
                    ? "bg-schedule-slot/50"
                    : !desk.hours && desk.dayOff(day) && "bg-schedule-closed/50",
                )}
                style={{ left: i * column, width: column }}
              >
                {shut.map(([from, to]) => (
                  <span
                    key={from}
                    aria-hidden
                    className="absolute inset-x-0 bg-schedule-closed"
                    style={{ top: y(from), height: y(to) - y(from) }}
                  />
                ))}
                {Array.from({ length: last - first - 1 }, (_, n) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: one line for each hour
                    key={n}
                    aria-hidden
                    className="absolute inset-x-0 h-px bg-schedule-line"
                    style={{ top: (n + 1) * HOUR }}
                  />
                ))}
                {nowSeen && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 z-[1] h-0.5 -translate-y-1/2 bg-schedule-now"
                    style={{ top: y(nowAt ?? 0) }}
                  />
                )}
                {lanes.map(({ item, lane, of }) => {
                  const at = part(spanOf(item, zone), day);
                  if (!at) return null;
                  const share = (column - 8) / of;
                  return (
                    <EventButton
                      key={item.id}
                      item={item}
                      desk={desk}
                      grab={(event, how) => grab(event, item, how)}
                      ends={at.height >= 28 ? "down" : undefined}
                      className="absolute"
                      style={{
                        top: at.top + 1,
                        height: at.height - 2,
                        left: 2 + lane * share,
                        width: share - 2,
                      }}
                    >
                      {item.state !== "actual" && (
                        <span
                          aria-hidden
                          className="absolute inset-y-1 start-1 w-[3px] rounded-full bg-current opacity-70"
                        />
                      )}
                      <span className="block h-full ps-1.5">
                        <BarWords
                          item={item}
                          span={spanOf(item, zone)}
                          clock={clock}
                          width={share + 18}
                          tall={at.height >= 38}
                          stacked
                        />
                      </span>
                    </EventButton>
                  );
                })}
                {ghost && held && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 z-20 transition-[translate] duration-fast-01 ease-out reduced-motion:transition-none"
                    style={{ translate: `0 ${ghost.top + 1}px` }}
                  >
                    <div
                      className={cn(
                        "mx-0.5 me-1.5 overflow-hidden px-1.5 py-0.5 type-label-01",
                        held.item
                          ? cn(barLook(held.item), "shadow-dragged ring-2 ring-event-ring")
                          : "rounded-event border-2 border-schedule-slot-border border-dashed bg-schedule-slot text-schedule-title",
                        held.verdict.blocked && "opacity-60 ring-schedule-clash",
                      )}
                      style={{ height: ghost.height - 2 }}
                    >
                      <span className="block truncate font-medium">{held.item?.title}</span>
                      <span className="block truncate tabular-nums">
                        {clock.times(held.span.from, held.span.to)}
                      </span>
                    </div>
                    {held.verdict.words.length > 0 && (
                      <PlaceProblem
                        words={held.verdict.words}
                        blocked={held.verdict.blocked}
                        className={cn(
                          "absolute top-full mt-1 whitespace-nowrap shadow-overlay",
                          i > days.length / 2 ? "right-0" : "left-0",
                        )}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
