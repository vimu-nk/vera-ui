import { Plus, X } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { CapacityRow, type CapacitySpan } from "../capacity-row/capacity-row";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { closeHint, hint } from "../lib/hint";
import { firstWeekday } from "../lib/locale";
import { toDay, useNow } from "../lib/time";
import { useWidth } from "../lib/use-width";
import { announce } from "../live-announcer/live-announcer";
import { barLook } from "../schedule/bar";
import { type Carried, takeIn } from "../schedule/carry";
import { useClock } from "../schedule/clock";
import { justDragged, type Point, trackDrag } from "../schedule/drag";
import { ItemDetails } from "../schedule/item-details";
import type { Saving } from "../schedule/items";
import {
  eachDay,
  isAllDay,
  placeAt,
  type ScheduleChange,
  type ScheduleItem,
  type SchedulePlace,
  type Span,
  spanOf,
  toLanes,
} from "../schedule/items";
import { judge, type PlaceCheck, type Verdict, type WhenBusy, withTravel } from "../schedule/judge";
import { usePending } from "../schedule/pending";
import { PlaceProblem } from "../schedule/problem";
import { RulerLines, TimeRuler } from "../schedule/ruler";
import {
  addDays,
  addMonths,
  MINUTE,
  makeScale,
  monthStart,
  shiftDays,
  snapTo,
  weekStart,
} from "../schedule/time-scale";
import { ScheduleToolbar } from "../schedule/toolbar";
import { closedSpans, type WorkingWeek } from "../working-hours/hours";
import { ScheduleBar } from "./schedule-bar";
import { ScheduleList } from "./schedule-list";

export interface ScheduleResource {
  id: string;
  name: string;
  /** A second line: a role, a plate number, a floor. */
  description?: string;
  image?: string;
  /** People get a round picture, things none. @default "thing" */
  kind?: "person" | "thing";
  /** Rows with the same group sit together under its name. */
  group?: string;
  /** Its own hours. Without them, the `workingHours` of the schedule. */
  hours?: WorkingWeek;
}

export type ScheduleView = "day" | "week" | "month";

const VIEW_NAMES: Record<ScheduleView, string> = { day: "Day", week: "Week", month: "Month" };
const GROUP = 28;
const PAD = 6;
const GAP = 4;
const FEW = 40;
const STEPS = [5, 10, 15, 20, 30, 60, 120, 180, 360];

export interface ResourceScheduleProps<Item extends ScheduleItem = ScheduleItem> {
  /** Names the schedule, in Title Case: "Workshop Schedule". */
  label: string;
  /** The rows, in order. */
  resources: readonly ScheduleResource[];
  items: readonly Item[];
  /** What a row is, in Title Case: "Vehicle". @default "Resource" */
  resourceLabel?: string;
  view?: ScheduleView;
  defaultView?: ScheduleView;
  onViewChange?: (view: ScheduleView) => void;
  /** @default day, week and month */
  views?: readonly ScheduleView[];
  /** A day inside what is shown, "2026-12-23". */
  date?: string;
  defaultDate?: string;
  onDateChange?: (day: string) => void;
  /** The hours of a day to show. Nights fold away. @default [6, 20] */
  hours?: readonly [number, number];
  /** The clock of the place this is about. @default the app's, else the person's own */
  timeZone?: string;
  /** 0 is Sunday, 1 is Monday. @default the FormatProvider's, else the region's */
  weekStartsOn?: 0 | 1 | 6;
  /** Minutes that moves jump by. @default 15 */
  snap?: number;
  /** Closed hours are shaded. */
  workingHours?: WorkingWeek;
  /**
   * What happens when something lands on something else: say so, push the others along, forbid
   * it, or nothing. @default "warn"
   */
  whenBusy?: WhenBusy;
  /** Your own rules. A text forbids the place and says why, `{ warning }` only tells. */
  check?: PlaceCheck<Item>;
  /**
   * Saves a move, with everything that moved along. When the promise fails, things glide back
   * and the message of the error is shown. Leave it out for a schedule people only read.
   */
  onChange?: (changes: ScheduleChange<Item>[]) => Saving;
  /** Lets people drag on an empty spot to add something, and adds a button for it. */
  onCreate?: (place: SchedulePlace) => void;
  /** The button, in Title Case. @default "Add" */
  createLabel?: string;
  /** Takes in what people drag from an Unplanned List. */
  onPlan?: (id: string, place: SchedulePlace) => Saving;
  /** A row along the bottom that says how full each part is. */
  capacity?: { label: string; spans: readonly CapacitySpan[]; unit?: string };
  /** More in the details of one item, such as a link to its page. */
  renderDetails?: (item: Item) => ReactNode;
  /** Beside the zoom, such as a filter. */
  toolbar?: ReactNode;
  hideToolbar?: boolean;
  /** Scrolls inside this height. @default 640 */
  maxHeight?: number | string;
  className?: string;
}

interface Held<Item> {
  how: "move" | "start" | "end" | "create" | "carry" | "keys";
  item: Item | null;
  /** Something that has no place yet. */
  carried?: Carried;
  span: Span;
  resource: string;
  verdict: Verdict<Item>;
}

interface Row {
  resource: ScheduleResource;
  top: number;
  height: number;
}

/**
 * People, vehicles, rooms or bays down the side and time along the top. Drag to move, or drag an
 * end to change the length: a flag on the ruler shows the time, an outline stays where it was,
 * and a problem is told before letting go. The same can be done with the keyboard and in a small
 * form. On a phone it becomes a list for one day.
 */
export function ResourceSchedule<Item extends ScheduleItem = ScheduleItem>({
  label,
  resources,
  items,
  resourceLabel = "Resource",
  view: givenView,
  defaultView = "day",
  onViewChange,
  views = ["day", "week", "month"],
  date: givenDate,
  defaultDate,
  onDateChange,
  hours = [6, 20],
  timeZone,
  weekStartsOn: starts,
  snap = 15,
  workingHours,
  whenBusy = "warn",
  check,
  onChange,
  onCreate,
  createLabel = "Add",
  onPlan,
  capacity,
  renderDetails,
  toolbar,
  hideToolbar,
  maxHeight = 640,
  className,
}: ResourceScheduleProps<Item>): ReactElement {
  const clock = useClock(timeZone);
  const weekStartsOn = starts ?? firstWeekday(clock.locale);
  const zone = clock.timeZone;
  const now = useNow();
  const today = toDay(now, zone);
  const [frame, width] = useWidth<HTMLDivElement>();
  const phone = width > 0 && width < 560;
  const [innerView, setInnerView] = useState(defaultView);
  const [innerDate, setInnerDate] = useState(defaultDate ?? today);
  const view = phone ? "day" : (givenView ?? innerView);
  const date = givenDate ?? innerDate;
  const pending = usePending(items);
  const shown = pending.shown;
  const [held, setHeld] = useState<Held<Item> | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const still = useRef<string | null>(null);
  const helpId = useId();

  const first =
    view === "day" ? date : view === "week" ? weekStart(date, weekStartsOn) : monthStart(date);
  const last =
    view === "day" ? date : view === "week" ? addDays(first, 6) : addDays(addMonths(first, 1), -1);
  const count = eachDay(first, last).length;
  const names = width < 760 ? 132 : 200;
  const room = Math.max(0, width - names - 2);
  const least =
    view === "day" ? (hours[1] - hours[0]) * 56 : view === "week" ? 7 * 116 : count * 36;
  const from0 = hours[0];
  const to0 = hours[1];
  const scale = useMemo(
    () =>
      makeScale({
        from: first,
        days: count,
        hours: view === "month" ? [0, 24] : [from0, to0],
        width: Math.max(room, least, 1),
        timeZone: zone,
      }),
    [first, count, view, from0, to0, room, least, zone],
  );
  const perHour = (scale.days[0]?.width ?? 0) / (view === "month" ? 24 : to0 - from0);
  const step =
    view === "month" ? undefined : STEPS.find((m) => m >= snap && (m / 60) * perHour >= 5);
  const bar = view === "day" ? 36 : view === "week" ? 32 : 22;

  // Rows, with the ones of a group together and room for things that overlap.
  const layout = useMemo(() => {
    const groups = [...new Set(resources.map((each) => each.group))];
    const mine = new Map<string, Item[]>();
    for (const item of shown) {
      if (!item.resource) continue;
      const span = withTravel(item, spanOf(item, zone));
      if (!scale.shows(span.from, span.to)) continue;
      const list = mine.get(item.resource);
      if (list) list.push(item);
      else mine.set(item.resource, [item]);
    }
    const rows: Row[] = [];
    const heads: { name: string; top: number }[] = [];
    const bars: { item: Item; span: Span; y: number; row: number; clashes: readonly Item[] }[] = [];
    let top = 0;
    for (const group of groups) {
      if (group !== undefined) {
        heads.push({ name: group, top });
        top += GROUP;
      }
      for (const resource of resources) {
        if (resource.group !== group) continue;
        const { placed, lanes } = toLanes(mine.get(resource.id) ?? [], (item) =>
          withTravel(item, spanOf(item, zone)),
        );
        for (const one of placed)
          bars.push({
            item: one.item,
            span: spanOf(one.item, zone),
            y: top + PAD + one.lane * (bar + GAP),
            row: rows.length,
            clashes: one.clashes,
          });
        const height = lanes * (bar + GAP) - GAP + PAD * 2 + 1;
        rows.push({ resource, top, height });
        top += height;
      }
    }
    return { rows, heads, bars, height: top };
  }, [resources, shown, scale, zone, bar]);
  const rowOf = useMemo(
    () => new Map(layout.rows.map((row) => [row.resource.id, row])),
    [layout.rows],
  );

  // With many rows, only the ones in sight are drawn.
  const many = layout.rows.length > FEW;
  const [seen, setSeen] = useState<readonly [number, number]>([0, 30]);
  const look = useCallback(() => {
    const el = box.current;
    if (!el || !many) return;
    const top = el.scrollTop - 200;
    const end = el.scrollTop + el.clientHeight + 200;
    let a = layout.rows.findIndex((row) => row.top + row.height > top);
    if (a < 0) a = 0;
    let b = a;
    while (b < layout.rows.length - 1 && (layout.rows[b]?.top ?? 0) < end) b += 1;
    setSeen((was) => (was[0] === a && was[1] === b ? was : [a, b]));
  }, [many, layout]);
  useLayoutEffect(look, [look]);
  const inSight = (row: number) => !many || (row >= seen[0] && row <= seen[1]);

  // Opens at the present when it does not fit.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || scale.width <= room + 1) return;
    const at = Date.now();
    el.scrollLeft = scale.shows(at, at + 1) ? Math.max(0, scale.x(at) - room / 3) : 0;
  }, [scale, room]);

  const hoursOf = (resource: string | undefined) =>
    resources.find((each) => each.id === resource)?.hours ?? workingHours;
  const rule = (item: Item | null, span: Span, resource: string | undefined) =>
    judge<Item>({
      item,
      span,
      resource,
      others: shown.filter((each) => each.resource === resource && each.id !== item?.id),
      whenBusy,
      check,
      hours: hoursOf(resource),
      timeZone: zone,
    });

  const go = (to: string) => {
    if (givenDate === undefined) setInnerDate(to);
    onDateChange?.(to);
  };
  const commit = (
    item: Item,
    span: Span,
    resource: string | undefined,
    pushed: Verdict<Item>["pushed"],
  ) => {
    const before = spanOf(item, zone);
    if (before.from === span.from && before.to === span.to && item.resource === resource) return;
    const changes = [
      { item, ...placeAt(item, span, resource, zone) },
      ...pushed.map((each) => ({
        item: each.item,
        ...placeAt(each.item, each.span, each.item.resource, zone),
      })),
    ];
    pending.run(
      changes.map(({ item: { id }, start, end, resource: to }) => ({
        id,
        to: { start, end, resource: to } as Partial<Item>,
      })),
      () => onChange?.(changes),
      item.title,
    );
    const row = rowOf.get(resource ?? "")?.resource.name;
    announce(
      `${item.title} is now on ${row}, ${clock.when({ start: new Date(span.from), end: new Date(span.to) })}.${pushed.length > 0 ? ` ${pushed.length} moved along.` : ""}`,
    );
  };

  /** Where a pointer is, on the ruler and in the rows. */
  const pointAt = (at: Point) => {
    const area = body.current?.getBoundingClientRect();
    const x = at.x - (area?.left ?? 0);
    const y = at.y - (area?.top ?? 0);
    const row =
      layout.rows.find((each) => y < each.top + each.height) ?? layout.rows[layout.rows.length - 1];
    return { x: Math.max(0, Math.min(scale.width - 1, x)), row };
  };
  const dayAt = (x: number) => Math.floor(x / (scale.days[0]?.width ?? 1));
  const same = (a: Held<Item> | null, b: Held<Item>) =>
    a?.span.from === b.span.from && a.span.to === b.span.to && a.resource === b.resource;

  /** Shows something in the hand. Looks at the place only when it is another one. */
  const hold = useRef<Held<Item> | null>(null);
  const take = (next: Omit<Held<Item>, "verdict"> | null) => {
    if (!next) {
      hold.current = null;
      setHeld(null);
      return;
    }
    if (!hold.current) closeHint();
    else if (same(hold.current, next as Held<Item>)) return;
    const probe =
      next.item ??
      (next.carried
        ? ({ ...next.carried, start: new Date(next.span.from), end: new Date(next.span.to) } as
            | ScheduleItem
            | Item)
        : null);
    const verdict = rule(probe as Item | null, next.span, next.resource);
    hold.current = { ...next, verdict };
    setHeld(hold.current);
  };

  const drag = (event: PointerEvent, item: Item, how: "move" | "start" | "end") => {
    if (!onChange || item.locked) return;
    event.stopPropagation();
    const span = spanOf(item, zone);
    const grabbed = pointAt({ x: event.clientX, y: event.clientY });
    const offset = grabbed.x - scale.x(span.from);
    const byDay = !step || isAllDay(item);
    trackDrag(event, {
      scrolls: () => [box.current],
      onStart: () => setOpen(null),
      onMove: (at) => {
        const { x, row } = pointAt(at);
        const resource = how === "move" ? (row?.resource.id ?? "") : (item.resource ?? "");
        const by = dayAt(x) - dayAt(grabbed.x);
        let next = span;
        if (how === "move") {
          if (byDay)
            next = { from: shiftDays(span.from, by, zone), to: shiftDays(span.to, by, zone) };
          else {
            const from = snapTo(scale.at(Math.max(0, x - offset)), step, zone);
            next = { from, to: from + (span.to - span.from) };
          }
        } else if (how === "end") {
          const to = byDay ? shiftDays(span.to, by, zone) : snapTo(scale.at(x), step, zone);
          next = { from: span.from, to: Math.max(to, span.from + (step ?? snap) * MINUTE) };
        } else {
          const from = byDay ? shiftDays(span.from, by, zone) : snapTo(scale.at(x), step, zone);
          next = { from: Math.min(from, span.to - (step ?? snap) * MINUTE), to: span.to };
        }
        take({ how, item, span: next, resource });
      },
      onEnd: (dropped) => {
        const end = hold.current;
        take(null);
        if (!dropped || !end) return;
        if (end.verdict.blocked) {
          announce(`Not moved. ${end.verdict.words.join(", ")}.`, "assertive");
          return;
        }
        still.current = item.id;
        commit(item, end.span, end.resource, end.verdict.pushed);
      },
    });
  };

  const draw = (event: PointerEvent) => {
    if (!onCreate || (event.target as HTMLElement).closest("button")) return;
    const start = pointAt({ x: event.clientX, y: event.clientY });
    if (!start.row) return;
    const resource = start.row.resource.id;
    const minutes = step ?? 1440;
    const anchor = step
      ? snapTo(scale.at(start.x) - (step * MINUTE) / 2, step, zone)
      : (scale.days[dayAt(start.x)]?.from ?? scale.from);
    trackDrag(event, {
      scrolls: () => [box.current],
      onStart: () => setOpen(null),
      onMove: (at) => {
        const { x } = pointAt(at);
        const to = step ? snapTo(scale.at(x), step, zone) : (scale.days[dayAt(x)]?.to ?? scale.to);
        const span =
          to > anchor
            ? { from: anchor, to: Math.max(to, anchor + minutes * MINUTE) }
            : { from: to, to: anchor + minutes * MINUTE };
        take({ how: "create", item: null, span, resource });
      },
      onEnd: (dropped) => {
        const end = hold.current;
        take(null);
        if (dropped && end && !end.verdict.blocked)
          onCreate({ start: new Date(end.span.from), end: new Date(end.span.to), resource });
      },
    });
  };

  // What people bring from an Unplanned List lands here.
  const land = useRef<Parameters<typeof takeIn>[0] | null>(null);
  land.current = {
    element: () => box.current,
    over: (carried, at) => {
      if (!at) return take(null);
      const { x, row } = pointAt(at);
      const from = step
        ? snapTo(scale.at(x), step, zone)
        : shiftDays((scale.days[dayAt(x)]?.from ?? scale.from) + 8 * 60 * MINUTE, 0, zone);
      take({
        how: "carry",
        item: null,
        carried,
        span: { from, to: from + carried.minutes * MINUTE },
        resource: row?.resource.id ?? "",
      });
    },
    drop: (carried) => {
      const end = hold.current;
      if (!end || end.verdict.blocked || !onPlan) return false;
      const place = {
        start: new Date(end.span.from),
        end: new Date(end.span.to),
        resource: end.resource,
      };
      pending.run([], () => onPlan(carried.id, place), carried.title);
      return true;
    },
  };
  const takes = Boolean(onPlan) && !phone;
  useEffect(() => {
    if (!takes) return;
    return takeIn({
      element: () => land.current?.element() ?? null,
      over: (carried, at) => land.current?.over(carried, at),
      drop: (carried, at) => land.current?.drop(carried, at) ?? false,
    });
  }, [takes]);

  /** Brings a spot into sight, beside the names and under the ruler. */
  const reveal = (x: number, y: number) => {
    const el = box.current;
    if (!el) return;
    const wide = el.clientWidth - names;
    if (x < el.scrollLeft) el.scrollLeft = Math.max(0, x - 24);
    else if (x > el.scrollLeft + wide - 80) el.scrollLeft = x - wide + 160;
    const tall = el.clientHeight - 60 - (capacity ? 44 : 0);
    if (y < el.scrollTop) el.scrollTop = Math.max(0, y - 12);
    else if (y + bar > el.scrollTop + tall) el.scrollTop = y + bar - tall + 12;
  };
  const focusOn = (id: string) => {
    const at = layout.bars.find((each) => each.item.id === id);
    if (!at) return;
    setActive(id);
    reveal(scale.x(at.span.from), at.y);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        body.current
          ?.querySelector<HTMLElement>(`[data-item="${CSS.escape(id)}"]`)
          ?.focus({ preventScroll: true }),
      ),
    );
  };

  const press = (event: KeyboardEvent, item: Item) => {
    const { key } = event;
    const now = hold.current;
    const carrying = now?.how === "keys" && now.item?.id === item.id;
    const arrow = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[key];
    const upright = key === "ArrowUp" || key === "ArrowDown";
    if (key === " " && !carrying) {
      event.preventDefault();
      if (!onChange || item.locked) {
        announce(`${item.title} can't be moved.`);
        return;
      }
      setOpen(null);
      take({ how: "keys", item, span: spanOf(item, zone), resource: item.resource ?? "" });
      announce(
        "Picked up. Use the arrow keys to move it, Shift and the arrow keys to change its length, Space to put it down, Escape to leave it where it was.",
        "assertive",
      );
      return;
    }
    if (carrying && now) {
      if (key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        take(null);
        announce(`${item.title} stays where it was.`, "assertive");
        return;
      }
      if (key === " " || key === "Enter") {
        event.preventDefault();
        if (now.verdict.blocked) {
          announce(`It can't go here. ${now.verdict.words.join(", ")}.`, "assertive");
          return;
        }
        take(null);
        still.current = item.id;
        commit(item, now.span, now.resource, now.verdict.pushed);
        return;
      }
      if (!arrow) return;
      event.preventDefault();
      const byDay = !step || isAllDay(item);
      const by = (at: number) => (byDay ? shiftDays(at, arrow, zone) : at + arrow * step * MINUTE);
      let { span, resource } = now;
      if (upright) {
        const index = layout.rows.findIndex((row) => row.resource.id === resource);
        resource = layout.rows[index + arrow]?.resource.id ?? resource;
      } else if (event.shiftKey) {
        const to = by(span.to);
        if (to > span.from) span = { from: span.from, to };
      } else span = { from: by(span.from), to: by(span.to) };
      take({ how: "keys", item, span, resource });
      const row = rowOf.get(resource);
      if (row) reveal(scale.x(span.from), row.top);
      const words = hold.current?.verdict.words ?? [];
      announce(
        [
          upright
            ? row?.resource.name
            : clock.when({ start: new Date(span.from), end: new Date(span.to) }),
          ...words,
        ].join(". "),
        "assertive",
      );
      return;
    }
    if (!arrow && key !== "Home" && key !== "End") return;
    event.preventDefault();
    const { bars } = layout;
    const index = bars.findIndex((each) => each.item.id === item.id);
    const here = bars[index];
    if (!here) return;
    let next = key === "Home" ? bars[0] : key === "End" ? bars[bars.length - 1] : undefined;
    if (arrow && !upright) next = bars[index + arrow];
    if (arrow && upright) {
      // The nearest one in the next row that has any.
      const rows = [...new Set(bars.map((each) => each.row))];
      const row = rows[rows.indexOf(here.row) + arrow];
      next = bars
        .filter((each) => each.row === row)
        .sort(
          (a, b) => Math.abs(a.span.from - here.span.from) - Math.abs(b.span.from - here.span.from),
        )[0];
    }
    if (next) focusOn(next.item.id);
  };

  // The bars get the newest functions without being drawn again.
  const act = useRef({ drag, press, open: setOpen, active: setActive });
  act.current = { drag, press, open: setOpen, active: setActive };
  const onBar = useMemo(
    () => ({
      down: (event: PointerEvent, item: Item, how: "move" | "start" | "end") =>
        act.current.drag(event, item, how),
      key: (event: KeyboardEvent, item: Item) => act.current.press(event, item),
      click: (item: Item) => {
        if (!justDragged()) act.current.open(item.id);
      },
      focus: (item: Item) => act.current.active(item.id),
      blur: () => {
        if (hold.current?.how !== "keys") return;
        hold.current = null;
        setHeld(null);
      },
    }),
    [],
  );
  useLayoutEffect(() => {
    still.current = null;
  });

  const openBar = open ? layout.bars.find((each) => each.item.id === open) : undefined;
  const opened = openBar?.item ?? shown.find((each) => each.id === open) ?? null;
  const tabStop = layout.bars.some((each) => each.item.id === active)
    ? active
    : layout.bars.find((each) => inSight(each.row))?.item.id;
  const heldRow = held ? rowOf.get(held.resource) : undefined;
  const heldX = held ? scale.x(held.span.from) : 0;
  const heldWidth = held ? Math.max(6, scale.x(held.span.to) - heldX) : 0;
  const heldY = (() => {
    if (!held || !heldRow) return 0;
    const inRow = layout.bars.filter(
      (each) => layout.rows[each.row] === heldRow && each.item.id !== held.item?.id,
    );
    const lanes = Math.round((heldRow.height - PAD * 2 - 1 + GAP) / (bar + GAP));
    for (let lane = 0; lane < lanes; lane += 1) {
      const y = heldRow.top + PAD + lane * (bar + GAP);
      if (
        !inRow.some((each) => {
          const pushed = held.verdict.pushed.find((one) => one.item.id === each.item.id);
          const span = pushed?.span ?? each.span;
          return each.y === y && span.from < held.span.to && span.to > held.span.from;
        })
      )
        return y;
    }
    return heldRow.top + PAD;
  })();
  const flag = held && {
    x: Math.max(40, heldX),
    words: step
      ? clock.times(held.span.from, held.span.to)
      : clock.shortDay(toDay(held.span.from, zone)),
  };
  const pushedOf = (id: string) => held?.verdict.pushed.find((each) => each.item.id === id)?.span;
  const nowX = now >= scale.from && now < scale.to ? scale.x(now) : null;
  const people = resources.some((each) => each.kind === "person");
  const goStep = (by: number) =>
    go(
      view === "day"
        ? addDays(date, by)
        : view === "week"
          ? addDays(date, by * 7)
          : addMonths(date, by),
    );

  return (
    <section aria-label={label} className={cn("min-w-0", className)} ref={frame}>
      {!hideToolbar && (
        <ScheduleToolbar
          title={
            view === "day"
              ? clock.longDay(date)
              : view === "month"
                ? clock.month(first)
                : clock.range(first, last)
          }
          step={VIEW_NAMES[view]}
          onStep={goStep}
          onToday={() => go(today)}
          atToday={today >= first && today <= last}
          views={
            phone ? undefined : views.map((each) => ({ value: each, label: VIEW_NAMES[each] }))
          }
          view={view}
          onView={(next) => {
            if (givenView === undefined) setInnerView(next as ScheduleView);
            onViewChange?.(next as ScheduleView);
          }}
          clock={clock}
          zoneAt={scale.from}
        >
          {toolbar}
          {onCreate && (
            <Button
              variant="secondary"
              startIcon={<Icon icon={Plus} />}
              onClick={() => {
                const base = today >= first && today <= last ? now : scale.from + 2 * 60 * MINUTE;
                const start = Math.ceil(base / (60 * MINUTE)) * 60 * MINUTE;
                onCreate({
                  start: new Date(start),
                  end: new Date(start + 60 * MINUTE),
                  resource: resources[0]?.id,
                });
              }}
            >
              {createLabel}
            </Button>
          )}
        </ScheduleToolbar>
      )}
      {pending.failure && (
        <div className="mb-3 flex animate-enter items-center gap-2 reduced-motion:animate-none">
          <PlaceProblem
            words={[`${pending.failure.title} is back where it was`, pending.failure.words]}
            blocked
          />
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="Dismiss"
            onClick={pending.forget}
            {...hint("Dismiss")}
          >
            <Icon icon={X} />
          </Button>
        </div>
      )}
      {resources.length === 0 ? (
        <EmptyState size="sm" title={`No ${resourceLabel}s to Show`} headingLevel={4}>
          Add one, or change the filters.
        </EmptyState>
      ) : phone ? (
        <ScheduleList
          resources={resources}
          resourceLabel={resourceLabel}
          bars={layout.bars}
          rows={layout.rows}
          clock={clock}
          whenBusy={whenBusy}
          onOpen={setOpen}
          body={body}
        />
      ) : (
        width > 0 && (
          <div
            ref={box}
            onScroll={many ? look : undefined}
            className="relative isolate overflow-auto overscroll-x-contain rounded-schedule border border-schedule-border bg-schedule-background"
            style={{ maxHeight }}
          >
            <div className="sticky top-0 z-30 flex" style={{ width: names + scale.width }}>
              <div
                className="sticky left-0 z-10 flex shrink-0 items-end border-schedule-line-strong border-e border-b bg-schedule-background px-3 pb-1.5 type-label-01 font-medium text-schedule-text"
                style={{ width: names }}
              >
                {resourceLabel}
              </div>
              <div className="border-schedule-line-strong border-b bg-schedule-background">
                <TimeRuler
                  scale={scale}
                  clock={clock}
                  today={today}
                  now={now}
                  flag={flag}
                  inset={names}
                />
              </div>
            </div>
            <div className="relative" style={{ height: layout.height, width: names + scale.width }}>
              <div
                ref={body}
                onPointerDown={onCreate ? draw : undefined}
                className={cn("absolute inset-y-0", onCreate && "cursor-cell")}
                style={{ left: names, width: scale.width }}
              >
                {/* Closed hours, behind the lines. */}
                {layout.rows.map((row, i) => {
                  if (!inSight(i)) return null;
                  const week = row.resource.hours ?? workingHours;
                  return (
                    <div
                      key={row.resource.id}
                      aria-hidden
                      className="absolute inset-x-0 border-schedule-line border-b"
                      style={{ top: row.top, height: row.height }}
                    >
                      {week &&
                        scale.days.map((day) =>
                          closedSpans(week, day.day, day.from, day.to, zone)
                            .filter(
                              (span) =>
                                view !== "month" || span.to - span.from >= day.to - day.from,
                            )
                            .map((span) => (
                              <span
                                key={span.from}
                                className="absolute inset-y-0 bg-schedule-closed"
                                style={{
                                  left: scale.x(span.from),
                                  width:
                                    (span.to >= day.to ? day.x + day.width : scale.x(span.to)) -
                                    scale.x(span.from),
                                }}
                              />
                            )),
                        )}
                    </div>
                  );
                })}
                <RulerLines scale={scale} />
                {layout.heads.map((head) => (
                  <div
                    key={head.name}
                    aria-hidden
                    className="absolute inset-x-0 border-schedule-line border-b bg-schedule-group"
                    style={{ top: head.top, height: GROUP }}
                  />
                ))}
                {held && heldRow && (
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bg-schedule-slot"
                    style={{ top: heldRow.top, height: heldRow.height - 1 }}
                  />
                )}
                {nowX !== null && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 w-px bg-schedule-now"
                    style={{ left: nowX }}
                  />
                )}
                <ul key={`${view} ${first}`} aria-label={label} className="m-0 list-none p-0">
                  {layout.bars.map((each) =>
                    inSight(each.row) || each.item.id === held?.item?.id ? (
                      <ScheduleBar<Item>
                        key={each.item.id}
                        item={each.item}
                        span={each.span}
                        moved={pushedOf(each.item.id)}
                        y={each.y}
                        height={bar}
                        scale={scale}
                        clock={clock}
                        inset={names}
                        row={layout.rows[each.row]?.resource.name ?? ""}
                        clashes={whenBusy === "allow" ? undefined : each.clashes}
                        trace={held?.item?.id === each.item.id}
                        selected={open === each.item.id}
                        tabStop={tabStop === each.item.id}
                        movable={Boolean(onChange) && !each.item.locked}
                        helpId={helpId}
                        still={still}
                        on={onBar}
                      />
                    ) : null,
                  )}
                </ul>
                {held && heldRow && (
                  <Ghost
                    held={held}
                    x={heldX}
                    y={heldY}
                    width={heldWidth}
                    height={bar}
                    edge={scale.width}
                    below={heldRow !== layout.rows[layout.rows.length - 1]}
                  />
                )}
              </div>
              <div
                className="pointer-events-none sticky left-0 z-20 h-full"
                style={{ width: names }}
              >
                {layout.heads.map((head) => (
                  <div
                    key={head.name}
                    className="absolute inset-x-0 flex items-center border-schedule-line border-b bg-schedule-group px-3 type-label-01 font-semibold text-schedule-title"
                    style={{ top: head.top, height: GROUP }}
                  >
                    <span className="truncate">{head.name}</span>
                  </div>
                ))}
                {layout.rows.map((row, i) =>
                  inSight(i) ? (
                    <div
                      key={row.resource.id}
                      className={cn(
                        "pointer-events-auto absolute inset-x-0 flex items-center gap-2 border-schedule-line border-b border-e border-e-schedule-line-strong px-3",
                        held?.resource === row.resource.id
                          ? "bg-schedule-background-hover"
                          : "bg-schedule-background",
                      )}
                      style={{ top: row.top, height: row.height }}
                    >
                      {people && (
                        <Avatar
                          name={row.resource.name}
                          image={row.resource.image}
                          kind={row.resource.kind === "person" ? "person" : "thing"}
                          size={view === "month" ? "sm" : "md"}
                          decorative
                        />
                      )}
                      <div className="min-w-0" {...hint(row.resource.name, { whenCut: true })}>
                        <div className="truncate type-body-compact-01 font-medium text-schedule-title">
                          {row.resource.name}
                        </div>
                        {row.resource.description && view !== "month" && (
                          <div className="truncate type-label-01 text-schedule-text">
                            {row.resource.description}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : null,
                )}
              </div>
            </div>
            {capacity && (
              <div
                className="sticky bottom-0 z-20 flex border-schedule-line-strong border-t bg-schedule-background"
                style={{ width: names + scale.width }}
              >
                <div
                  className="sticky left-0 z-10 flex shrink-0 items-center border-schedule-line-strong border-e bg-schedule-background px-3 type-label-01 font-medium text-schedule-title"
                  style={{ width: names }}
                >
                  {capacity.label}
                </div>
                <CapacityRow
                  {...capacity}
                  hideLabel
                  className="flex-1"
                  place={(span) => {
                    if (span.from === undefined || span.to === undefined) return null;
                    if (!scale.shows(span.from, span.to)) return null;
                    const left = scale.x(span.from);
                    return { left, width: scale.x(span.to) - left };
                  }}
                />
              </div>
            )}
          </div>
        )
      )}
      <p id={helpId} hidden>
        {onChange
          ? "Press Enter for details, or Space to pick it up and move it with the arrow keys."
          : "Press Enter for details."}
      </p>
      <ItemDetails<Item>
        item={opened}
        anchor={() =>
          body.current?.querySelector<HTMLElement>(`[data-item="${CSS.escape(open ?? "")}"]`) ??
          null
        }
        onClose={() => setOpen(null)}
        clock={clock}
        resources={resources}
        resourceLabel={resourceLabel}
        problems={
          whenBusy !== "allow" && openBar?.clashes.length
            ? [`Overlaps ${openBar.clashes.map((each) => each.title).join(", ")}`]
            : []
        }
        judge={(item, place) => rule(item, spanOf(place, zone), place.resource)}
        onMove={
          onChange &&
          ((item, place) => {
            const span = spanOf(place, zone);
            commit(item, span, place.resource, rule(item, span, place.resource).pushed);
          })
        }
      >
        {opened && renderDetails?.(opened)}
      </ItemDetails>
    </section>
  );
}

/** What is in the hand: snapped to where it would land, with what is wrong under it. */
function Ghost<Item extends ScheduleItem>({
  held,
  x,
  y,
  width,
  height,
  edge,
  below,
}: {
  held: Held<Item>;
  x: number;
  y: number;
  width: number;
  height: number;
  edge: number;
  below: boolean;
}): ReactElement {
  const { words, blocked, pushed } = held.verdict;
  const look = held.item ?? { color: held.carried?.color, state: undefined };
  const title = held.item?.title ?? held.carried?.title;
  const alongside = pushed.length > 0 && words.length === 0;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-20 transition-[translate] duration-fast-01 ease-out reduced-motion:transition-none"
      style={{ translate: `${x}px ${y}px` }}
    >
      <div
        className={cn(
          "flex items-center overflow-hidden px-1.5",
          title
            ? cn(barLook(look), "shadow-dragged ring-2 ring-event-ring")
            : "rounded-event border-2 border-schedule-slot-border border-dashed bg-schedule-slot",
          blocked && "opacity-60 ring-schedule-clash",
        )}
        style={{ width, height }}
      >
        {title && <span className="truncate type-label-01 font-medium">{title}</span>}
      </div>
      {(words.length > 0 || alongside) && (
        <span
          className={cn(
            "absolute whitespace-nowrap shadow-overlay",
            below ? "top-full mt-1" : "bottom-full mb-1",
            x > edge - 220 ? "right-0" : "left-0",
          )}
        >
          <PlaceProblem
            words={
              alongside
                ? [
                    pushed.length === 1
                      ? `${pushed[0]?.item.title} moves along`
                      : `${pushed.length} move along`,
                  ]
                : words
            }
            blocked={blocked}
            quiet={alongside}
            className={alongside ? "bg-schedule-background" : undefined}
          />
        </span>
      )}
    </div>
  );
}
