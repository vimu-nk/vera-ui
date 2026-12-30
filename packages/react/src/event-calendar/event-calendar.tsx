import { Plus, X } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { closeHint, hint } from "../lib/hint";
import { firstWeekday, weekendOf } from "../lib/locale";
import { daysBetween, toDay, useNow } from "../lib/time";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { useClock } from "../schedule/clock";
import { ItemDetails } from "../schedule/item-details";
import type { Saving } from "../schedule/items";
import {
  eachDay,
  placeAt,
  type ScheduleChange,
  type ScheduleItem,
  type SchedulePlace,
  type Span,
  spanOf,
} from "../schedule/items";
import { judge, type PlaceCheck, type WhenBusy } from "../schedule/judge";
import { usePending } from "../schedule/pending";
import { PlaceProblem } from "../schedule/problem";
import {
  addDays,
  addMonths,
  MINUTE,
  monthStart,
  shiftDays,
  weekdayOf,
  weekStart,
} from "../schedule/time-scale";
import { ScheduleToolbar } from "../schedule/toolbar";
import { scheduleWords } from "../schedule/words";
import { openOn, type WorkingWeek } from "../working-hours/hours";
import { Agenda } from "./agenda";
import { type Desk, type HeldEvent, isLong } from "./desk";
import { MonthGrid } from "./month-grid";
import { TimeGrid } from "./time-grid";
import { eventCalendarWords } from "./words";

export type CalendarView = "month" | "week" | "day" | "agenda";

export interface EventCalendarProps<Item extends ScheduleItem = ScheduleItem> {
  /** Names the calendar, in Title Case: "Exam Calendar". */
  label: string;
  items: readonly Item[];
  view?: CalendarView;
  /** @default "month" */
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** @default month, week, day and agenda */
  views?: readonly CalendarView[];
  /** A day inside what is shown, "2026-12-23". */
  date?: string;
  defaultDate?: string;
  onDateChange?: (day: string) => void;
  /** The hours that can be seen in a week or a day. @default [0, 24] */
  hours?: readonly [number, number];
  /** The clock of the place this is about. @default the app's, else the person's own */
  timeZone?: string;
  /**
   * The first day of the week: 0 is Sunday, 1 is Monday, 6 is Saturday.
   * @default the FormatProvider's, else the region's
   */
  weekStartsOn?: 0 | 1 | 6;
  /** Minutes that moves jump by. @default 15 */
  snap?: number;
  /** Closed hours and closed days are shaded. Without it, the weekend of the region is. */
  workingHours?: WorkingWeek;
  /** Events may overlap unless you say otherwise. @default "allow" */
  whenBusy?: WhenBusy;
  /** Your own rules. A text forbids the place and says why, `{ warning }` only tells. */
  check?: PlaceCheck<Item>;
  /** Saves a move. When the promise fails, the event goes back and the reason is shown. */
  onChange?: (changes: ScheduleChange<Item>[]) => Saving;
  /** Lets people drag on an empty spot to add something, and adds a button for it. */
  onCreate?: (place: SchedulePlace) => void;
  /** The button, in Title Case. @default "Add Event" */
  createLabel?: string;
  /** More in the details of one event. */
  renderDetails?: (item: Item) => ReactNode;
  toolbar?: ReactNode;
  /** The week and the day scroll inside this height. @default 640 */
  maxHeight?: number | string;
  className?: string;
}

/**
 * Events by month, week, day or as a list. Drag to move, drag an end to change the length, or
 * drag on an empty spot to add one. The same moves are in the details of each event and on the
 * keyboard. A phone shows the list.
 */
export function EventCalendar<Item extends ScheduleItem = ScheduleItem>({
  label,
  items,
  view: givenView,
  defaultView = "month",
  onViewChange,
  views = ["month", "week", "day", "agenda"],
  date: givenDate,
  defaultDate,
  onDateChange,
  hours = [0, 24],
  timeZone,
  weekStartsOn: starts,
  snap = 15,
  workingHours,
  whenBusy = "allow",
  check,
  onChange,
  onCreate,
  createLabel,
  renderDetails,
  toolbar,
  maxHeight = 640,
  className,
}: EventCalendarProps<Item>): ReactElement {
  const words = useWords("eventCalendar", eventCalendarWords);
  const shared = useWords("schedule", scheduleWords);
  const clock = useClock(timeZone);
  const weekStartsOn = starts ?? firstWeekday(clock.locale);
  const zone = clock.timeZone;
  const now = useNow();
  const today = toDay(now, zone);
  const [frame, width, node] = useWidth<HTMLElement>();
  const phone = width > 0 && width < 560;
  const [innerView, setInnerView] = useState(defaultView);
  const [innerDate, setInnerDate] = useState(defaultDate ?? today);
  const chosen = givenView ?? innerView;
  const view = phone ? (chosen === "day" ? "day" : "agenda") : chosen;
  const date = givenDate ?? innerDate;
  const pending = usePending(items);
  const shown = pending.shown;
  const [held, setHeld] = useState<HeldEvent<Item> | null>(null);
  const hold = useRef<HeldEvent<Item> | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const helpId = useId();

  const start =
    view === "month"
      ? weekStart(monthStart(date), weekStartsOn)
      : view === "day"
        ? date
        : view === "week"
          ? weekStart(date, weekStartsOn)
          : date;
  const end =
    view === "month"
      ? addDays(weekStart(addDays(addMonths(monthStart(date), 1), -1), weekStartsOn), 6)
      : view === "day"
        ? date
        : view === "week"
          ? addDays(start, 6)
          : addDays(date, phone ? 6 : 13);

  const go = (to: string) => {
    if (givenDate === undefined) setInnerDate(to);
    onDateChange?.(to);
  };
  const see = (to: CalendarView) => {
    if (givenView === undefined) setInnerView(to);
    onViewChange?.(to);
  };
  const rule = (item: Item | null, span: Span) =>
    judge<Item>({
      item,
      span,
      resource: item?.resource,
      others: shown.filter((each) => each.id !== item?.id),
      whenBusy,
      check,
      hours: undefined,
      timeZone: zone,
      say: shared,
    });
  const take = (next: Omit<HeldEvent<Item>, "verdict"> | null) => {
    if (!next) {
      hold.current = null;
      setHeld(null);
      return;
    }
    const last = hold.current;
    if (last?.span.from === next.span.from && last.span.to === next.span.to) return;
    if (!last) {
      closeHint();
      setOpen(null);
    }
    hold.current = { ...next, verdict: rule(next.item, next.span) };
    setHeld(hold.current);
  };
  const move = (item: Item, place: SchedulePlace) => {
    pending.run(
      [{ id: item.id, to: { start: place.start, end: place.end } as Partial<Item> }],
      () => onChange?.([{ item, ...place, resource: item.resource }]),
      item.title,
    );
    announce(words.isNow(item.title, clock.when(place)));
  };
  const drop = () => {
    const last = hold.current;
    take(null);
    if (!last) return;
    if (last.verdict.blocked) {
      announce(shared.notMoved(last.verdict.words.join(". ")), "assertive");
      return;
    }
    if (!last.item) {
      onCreate?.(
        last.allDay
          ? { start: toDay(last.span.from, zone), end: toDay(last.span.to - 1, zone) }
          : { start: new Date(last.span.from), end: new Date(last.span.to) },
      );
      return;
    }
    const before = spanOf(last.item, zone);
    if (before.from === last.span.from && before.to === last.span.to) return;
    move(last.item, placeAt(last.item, last.span, last.item.resource, zone));
  };

  const order = shown
    .map((item) => ({ item, span: spanOf(item, zone) }))
    .filter(({ span }) => {
      const first = toDay(span.from, zone);
      return first <= end && toDay(span.to - 1, zone) >= start;
    })
    .sort((a, b) => a.span.from - b.span.from);
  const find = (id: string | null) =>
    node?.querySelector<HTMLElement>(`[data-item="${CSS.escape(id ?? "")}"]`) ??
    (id ? document.querySelector<HTMLElement>(`[data-item="${CSS.escape(id)}"]`) : null);
  const focusOn = (id: string) => {
    setActive(id);
    requestAnimationFrame(() => {
      const el = find(id);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  };

  const onKey = (event: KeyboardEvent, item: Item) => {
    const { key } = event;
    const last = hold.current;
    const carrying = last?.how === "keys";
    const arrow = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[key];
    const upright = key === "ArrowUp" || key === "ArrowDown";
    if (key === " " && !carrying) {
      event.preventDefault();
      if (!onChange || item.locked) {
        announce(shared.cantMove(item.title));
        return;
      }
      take({ how: "keys", item, span: spanOf(item, zone), allDay: isLong(item, clock) });
      announce(shared.pickedUp, "assertive");
      return;
    }
    if (carrying && last) {
      if (key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        take(null);
        announce(shared.stays(item.title), "assertive");
        return;
      }
      if (key === " " || key === "Enter") {
        event.preventDefault();
        if (last.verdict.blocked)
          announce(shared.cantGoHere(last.verdict.words.join(". ")), "assertive");
        else {
          drop();
          focusOn(item.id);
        }
        return;
      }
      if (!arrow) return;
      event.preventDefault();
      const grid = view === "week" || view === "day";
      const by = (at: number) =>
        !upright
          ? shiftDays(at, arrow, zone)
          : grid && !last.allDay
            ? at + arrow * snap * MINUTE
            : shiftDays(at, arrow * 7, zone);
      const span = event.shiftKey
        ? { from: last.span.from, to: by(last.span.to) }
        : { from: by(last.span.from), to: by(last.span.to) };
      if (span.to <= span.from) return;
      const day = toDay(span.from, zone);
      if (day < start || day > end) return;
      take({ how: "keys", item, span, allDay: last.allDay });
      announce(
        [
          clock.when(placeAt(item, span, undefined, zone)),
          ...(hold.current?.verdict.words ?? []),
        ].join(". "),
        "assertive",
      );
      return;
    }
    if (!arrow) return;
    event.preventDefault();
    // Only what can be seen: in a full month some are behind a button.
    let i = order.findIndex((each) => each.item.id === item.id) + arrow;
    while (order[i] && !find(order[i]?.item.id ?? null)) i += arrow;
    const next = order[i];
    if (next) focusOn(next.item.id);
  };

  const desk: Desk<Item> = {
    items: order.map((each) => each.item),
    clock,
    today,
    now,
    held,
    open,
    tabStop: order.some((each) => each.item.id === active)
      ? (active ?? undefined)
      : order[0]?.item.id,
    helpId,
    snap,
    hours: workingHours,
    dayOff: (day) =>
      workingHours
        ? openOn(workingHours, day).times.length === 0
        : weekendOf(clock.locale).includes(weekdayOf(day)),
    canMove: Boolean(onChange),
    canCreate: Boolean(onCreate),
    take,
    drop,
    onOpen: setOpen,
    onKey,
    onFocus: setActive,
    onBlur: () => {
      if (hold.current?.how === "keys") take(null);
    },
  };
  const opened = shown.find((each) => each.id === open) ?? null;
  const step =
    view === "month"
      ? "month"
      : view === "day"
        ? "day"
        : view === "week" || phone
          ? "week"
          : "twoWeeks";
  const goStep = (by: number) =>
    go(
      view === "month"
        ? addMonths(monthStart(date), by)
        : addDays(date, by * (view === "day" ? 1 : view === "week" || phone ? 7 : 14)),
    );

  return (
    <section aria-label={label} className={cn("min-w-0", className)} ref={frame}>
      <ScheduleToolbar
        title={
          view === "month"
            ? clock.month(date)
            : view === "day"
              ? clock.longDay(date)
              : clock.range(start, end)
        }
        step={step}
        onStep={goStep}
        onToday={() => go(today)}
        atToday={
          view === "month"
            ? today.slice(0, 7) === date.slice(0, 7)
            : view === "agenda"
              ? date === today
              : today >= start && today <= end
        }
        views={phone ? undefined : views.map((each) => ({ value: each, label: shared[each] }))}
        view={view}
        onView={(next) => see(next as CalendarView)}
        clock={clock}
        action={
          onCreate && (
            <Button
              startIcon={<Icon icon={Plus} />}
              onClick={() => {
                const from = Math.ceil(now / (60 * MINUTE)) * 60 * MINUTE;
                // The same hour on the first day in sight, when today is not.
                const at =
                  today >= start && today <= end
                    ? from
                    : shiftDays(
                        from,
                        daysBetween(today, view === "month" ? monthStart(date) : start),
                        zone,
                      );
                onCreate({ start: new Date(at), end: new Date(at + 60 * MINUTE) });
              }}
            >
              {createLabel ?? words.addEvent}
            </Button>
          )
        }
      >
        {toolbar}
      </ScheduleToolbar>
      {pending.failure && (
        <div className="mb-3 flex animate-enter items-center gap-2 reduced-motion:animate-none">
          <PlaceProblem
            words={[shared.isBack(pending.failure.title), pending.failure.words]}
            blocked
          />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label={shared.dismiss}
            onClick={pending.forget}
            {...hint(shared.dismiss)}
          >
            <Icon icon={X} />
          </Button>
        </div>
      )}
      {width > 0 &&
        (view === "month" ? (
          <MonthGrid
            first={start}
            last={end}
            month={date.slice(0, 7)}
            lines={width < 900 ? 3 : 4}
            desk={desk}
            onDay={(day) => {
              go(day);
              see("day");
            }}
          />
        ) : view === "agenda" ? (
          <Agenda first={start} last={end} desk={desk} />
        ) : (
          <TimeGrid
            key={start}
            days={eachDay(start, end)}
            desk={desk}
            hours={hours}
            width={width}
            maxHeight={maxHeight}
          />
        ))}
      <div className="flex flex-wrap justify-between gap-x-4 pt-2.5 type-helper-01 text-schedule-text">
        {/* The month reads out its own count, together with its name. */}
        <span aria-hidden={view === "month" || undefined}>{words.count(order.length)}</span>
        {/* The place without its continent: "New York, UTC-5". */}
        <span>{words.timesIn(clock.zone(now).replace(/^.*\//, ""))}</span>
      </div>
      <p id={helpId} hidden>
        {onChange ? shared.help : shared.helpReadOnly}
      </p>
      <ItemDetails<Item>
        item={opened}
        anchor={() => find(open)}
        onClose={() => setOpen(null)}
        clock={clock}
        judge={(item, place) => rule(item, spanOf(place, zone))}
        onMove={onChange && ((item, place) => move(item, place))}
      >
        {opened && renderDetails?.(opened)}
      </ItemDetails>
    </section>
  );
}
