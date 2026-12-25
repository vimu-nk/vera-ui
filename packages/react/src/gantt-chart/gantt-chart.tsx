import { CaretRight, Path, X } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { closeHint, hint } from "../lib/hint";
import { firstWeekday } from "../lib/locale";
import { daysBetween, toDay, useNow } from "../lib/time";
import { useWidth } from "../lib/use-width";
import { announce } from "../live-announcer/live-announcer";
import { useClock } from "../schedule/clock";
import { justDragged, trackDrag } from "../schedule/drag";
import type { Saving } from "../schedule/items";
import { usePending } from "../schedule/pending";
import { PlaceProblem } from "../schedule/problem";
import { RulerLines, TimeRuler } from "../schedule/ruler";
import { addDays, earlier, later, monthStart, weekStart } from "../schedule/time-scale";
import { ScheduleToolbar } from "../schedule/toolbar";
import { ToggleButton } from "../toggle-button/toggle-button";
import { GanttBar } from "./gantt-bar";
import { GanttList } from "./gantt-list";
import { type DrawnLink, GanttLinks } from "./links";
import {
  addWorkdays,
  countWorkdays,
  type Days,
  type DaysOff,
  dayScale,
  type GanttChange,
  type GanttTask,
  makePlan,
  moveAlong,
  type PlanRow,
  shiftDays,
  tooEarly,
  workday,
} from "./plan";
import { type MoveVerdict, TaskDetails, writeDays } from "./task-details";

export type GanttZoom = "days" | "weeks" | "months";

const ZOOMS: Record<GanttZoom, { label: string; one: number }> = {
  days: { label: "Days", one: 34 },
  weeks: { label: "Weeks", one: 14 },
  months: { label: "Months", one: 4 },
};
const ROW = 36;
const MANY = 60;
/** Half the height of a bar, a phase and a milestone. */
const HALF = { task: 11, phase: 5, milestone: 9 };

export interface GanttChartProps<Task extends GanttTask = GanttTask> {
  /** Names the chart, in Title Case: "Warehouse Move". */
  label: string;
  /** Phases, tasks and milestones. Tasks name their phase with `parent`. */
  tasks: readonly Task[];
  /** How much time fits on the screen. @default the closest one that shows the whole plan */
  zoom?: GanttZoom;
  defaultZoom?: GanttZoom;
  onZoomChange?: (zoom: GanttZoom) => void;
  /** Days nobody works, 0 for Sunday to 6 for Saturday. Lengths leave them out. @default [0, 6] */
  daysOff?: DaysOff;
  /** The place whose today it is. @default the app's, else the person's own */
  timeZone?: string;
  /** Shows the tasks that decide the end date, and how far the others can slip. */
  criticalPath?: boolean;
  defaultCriticalPath?: boolean;
  onCriticalPathChange?: (shown: boolean) => void;
  /** Phases that start folded. */
  defaultFolded?: readonly string[];
  /**
   * What tasks do when the one before them ends later: move along, or stay and be marked.
   * @default "push"
   */
  whenLate?: "push" | "stay";
  /** Your own rules. A text forbids the days and says why, `{ warning }` only tells. */
  check?: (task: Task, days: Days) => string | { warning: string } | undefined;
  /**
   * Saves a move, with everything that moved along. When the promise fails, things glide back
   * and the message of the error is shown. Leave it out for a plan people only read.
   */
  onChange?: (changes: GanttChange<Task>[]) => Saving;
  /** More in the details of one task, such as a link to its page. */
  renderDetails?: (task: Task) => ReactNode;
  /** Beside the zoom, such as a filter. */
  toolbar?: ReactNode;
  hideToolbar?: boolean;
  /** Scrolls inside this height. @default 640 */
  maxHeight?: number | string;
  className?: string;
}

interface Held {
  id: string;
  how: "move" | "start" | "end" | "keys";
  to: Days;
  /** Where everything is while it is held. */
  moved: ReadonlyMap<string, Days>;
  verdict: MoveVerdict;
}

/**
 * Tasks over time, and what has to finish first. Drag a task and the ones that wait for it move
 * along while you hold it. The solid part of a bar is done, the light part is still to come, and
 * an outline stays where the original plan had it. One button shows the tasks that decide the
 * end date. The keyboard and a small form do the same as dragging; on a phone it is a list.
 */
export function GanttChart<Task extends GanttTask = GanttTask>({
  label,
  tasks,
  zoom: givenZoom,
  defaultZoom,
  onZoomChange,
  daysOff = [0, 6],
  timeZone,
  criticalPath,
  defaultCriticalPath = false,
  onCriticalPathChange,
  defaultFolded = [],
  whenLate = "push",
  check,
  onChange,
  renderDetails,
  toolbar,
  hideToolbar,
  maxHeight = 640,
  className,
}: GanttChartProps<Task>): ReactElement {
  const clock = useClock(timeZone);
  const today = toDay(useNow(), clock.timeZone);
  const [frame, width] = useWidth<HTMLDivElement>();
  const phone = width > 0 && width < 560;
  const [innerZoom, setInnerZoom] = useState(defaultZoom);
  const [innerChain, setInnerChain] = useState(defaultCriticalPath);
  const chain = criticalPath ?? innerChain;
  const [folded, setFolded] = useState<ReadonlySet<string>>(() => new Set(defaultFolded));
  const pending = usePending(tasks);
  const offKey = daysOff.join();
  const off = useMemo<DaysOff>(() => (offKey ? offKey.split(",").map(Number) : []), [offKey]);
  const plan = useMemo(() => makePlan(pending.shown, off), [pending.shown, off]);
  const [held, setHeld] = useState<Held | null>(null);
  const hold = useRef<Held | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const still = useRef<string | null>(null);
  const helpId = useId();

  const names = width < 760 ? 168 : 256;
  const room = Math.max(0, width - names - 2);
  /** Where the ruler starts and how many days it needs, with some air on both sides. */
  const frameOf = (each: GanttZoom) => {
    const least = plan.start || today;
    const from =
      each === "months"
        ? monthStart(addDays(least, -7))
        : weekStart(addDays(least, each === "days" ? -2 : -4), firstWeekday(clock.locale));
    const after = { days: 4, weeks: 8, months: 24 }[each];
    return { from, count: daysBetween(from, plan.end || today) + 1 + after };
  };
  const fits = (each: GanttZoom) => frameOf(each).count * ZOOMS[each].one <= room;
  const zoom =
    givenZoom ?? innerZoom ?? (["days", "weeks", "months"] as const).find(fits) ?? "weeks";
  const { from: first, count: least } = frameOf(zoom);
  const scale = useMemo(() => {
    const { one } = ZOOMS[zoom];
    const count = Math.max(least, Math.floor(room / one), 1);
    return dayScale(first, count, Math.max(one, room / count));
  }, [zoom, first, least, room]);
  const one = scale.days[0]?.width ?? 1;
  const xOf = (day: string) => scale.x(Date.parse(day));

  const folds = (id: string | undefined): boolean => {
    for (let at = id; at !== undefined; at = plan.row.get(at)?.task.parent)
      if (folded.has(at)) return true;
    return false;
  };
  const rows = plan.rows.filter((row) => !folds(row.task.parent));
  const indexOf = new Map(rows.map((row, i) => [row.task.id, i]));
  const height = rows.length * ROW;

  // While something is held, everything it moves is drawn where it would land.
  const daysOf = (row: PlanRow<Task>): Days => {
    if (!held) return row;
    if (row.leaves.length === 0) return held.moved.get(row.task.id) ?? row;
    const all = row.leaves.map((id) => held.moved.get(id) ?? (plan.row.get(id) as Days));
    return {
      start: all.reduce((least, each) => earlier(least, each.start), all[0]?.start as string),
      end: all.reduce((most, each) => later(most, each.end), all[0]?.end as string),
    };
  };

  // With many rows, only the ones in sight are drawn.
  const many = rows.length > MANY;
  const [seen, setSeen] = useState<readonly [number, number]>([0, 30]);
  const look = useCallback(() => {
    const el = box.current;
    if (!el || !many) return;
    const a = Math.max(0, Math.floor(el.scrollTop / ROW) - 6);
    const b = Math.ceil((el.scrollTop + el.clientHeight) / ROW) + 6;
    setSeen((was) => (was[0] === a && was[1] === b ? was : [a, b]));
  }, [many]);
  useLayoutEffect(look, [look]);
  const inSight = (i: number) => !many || (i >= seen[0] && i <= seen[1]);

  // Opens at the present when the plan does not fit.
  const fitted = scale.width <= room + 1;
  const toToday = useCallback(
    (smoothly: boolean) => {
      const el = box.current;
      if (!el) return;
      const at = Date.parse(today);
      const left = at < scale.from || at >= scale.to ? 0 : Math.max(0, scale.x(at) - room / 3);
      el.scrollTo({ left, behavior: smoothly ? "smooth" : "instant" });
    },
    [scale, room, today],
  );
  const opened = useRef("");
  useLayoutEffect(() => {
    // Once for each zoom: a task that moves must not scroll the plan away.
    const key = `${zoom} ${room > 0}`;
    if (fitted || opened.current === key || room === 0) return;
    opened.current = key;
    toToday(false);
  }, [fitted, zoom, room, toToday]);

  const judge = (row: PlanRow<Task>, to: Days): MoveVerdict & { moved: Map<string, Days> } => {
    const { moved, pushed } = moveAlong(plan, row.task.id, to, off, whenLate === "push");
    const words: string[] = [];
    const also: string[] = [];
    let blocked = false;
    const early = plan.links
      .filter((link) => link.to === row.task.id)
      .map((link) => plan.row.get(link.from) as PlanRow<Task>)
      .filter((first) => tooEarly(first, to.start, row.task.milestone));
    if (early.length > 0)
      words.push(`Starts before ${early.map((each) => each.task.title).join(" and ")} finishes`);
    const mine = check?.(row.task, to);
    if (typeof mine === "string") {
      words.unshift(mine);
      blocked = true;
    } else if (mine) words.push(mine.warning);
    if (pushed.length > 0)
      also.push(
        pushed.length === 1
          ? `${plan.row.get(pushed[0] as string)?.task.title} moves along`
          : `${pushed.length} others move along`,
      );
    let end = "";
    for (const each of plan.rows) {
      if (each.leaves.length > 0) continue;
      const last = (moved.get(each.task.id) ?? each).end;
      if (last > end) end = last;
    }
    if (end !== plan.end)
      also.push(
        `The plan ends ${writeDays(Math.abs(daysBetween(plan.end, end)))} ${end > plan.end ? "later" : "earlier"}, on ${clock.shortDay(end)}`,
      );
    return { words, also, blocked, moved };
  };

  const take = (next: Pick<Held, "id" | "how" | "to"> | null) => {
    if (!next) {
      hold.current = null;
      setHeld(null);
      return;
    }
    if (!hold.current) closeHint();
    else if (hold.current.to.start === next.to.start && hold.current.to.end === next.to.end) return;
    const { moved, ...verdict } = judge(plan.row.get(next.id) as PlanRow<Task>, next.to);
    hold.current = { ...next, moved, verdict };
    setHeld(hold.current);
  };
  const commit = (row: PlanRow<Task>, to: Days) => {
    if (to.start === row.start && to.end === row.end) return;
    const { moved, also } = judge(row, to);
    const changes = [...moved].flatMap(([id, days]) => {
      const was = plan.row.get(id) as PlanRow<Task>;
      return was.start === days.start && was.end === days.end ? [] : [{ task: was.task, ...days }];
    });
    if (changes.length === 0) return;
    pending.run(
      changes.map(({ task, start, end }) => ({
        id: task.id,
        to: (task.end === undefined ? { start } : { start, end }) as Partial<Task>,
      })),
      () => onChange?.(changes),
      row.task.title,
    );
    announce(`${row.task.title} is now ${wordsOf(to)}.${also.map((each) => ` ${each}.`).join("")}`);
  };
  const wordsOf = ({ start, end }: Days) =>
    start === end ? clock.shortDay(start) : `${clock.shortDay(start)} to ${clock.shortDay(end)}`;

  const drag = (event: PointerEvent, row: PlanRow<Task>, how: "move" | "start" | "end") => {
    if (!onChange || row.task.locked) return;
    event.stopPropagation();
    const area = () => body.current?.getBoundingClientRect().left ?? 0;
    const from = event.clientX - area();
    trackDrag(event, {
      scrolls: () => [box.current],
      onStart: () => setOpen(null),
      onMove: (at) => {
        const by = Math.round((at.x - area() - from) / one);
        let to: Days;
        if (how === "move") {
          const start = workday(addDays(row.start, by), off);
          to = {
            start,
            end: addWorkdays(start, Math.max(1, countWorkdays(row.start, row.end, off)) - 1, off),
          };
        } else if (how === "start") {
          const start = workday(addDays(row.start, by), off);
          to = { start: earlier(start, row.end), end: row.end };
        } else {
          const end = workday(addDays(row.end, by), off, -1);
          to = { start: row.start, end: later(end, row.start) };
        }
        take({ id: row.task.id, how, to });
      },
      onEnd: (dropped) => {
        const end = hold.current;
        take(null);
        if (!dropped || !end) return;
        if (end.verdict.blocked) {
          announce(`Not moved. ${end.verdict.words.join(", ")}.`, "assertive");
          return;
        }
        still.current = row.task.id;
        commit(row, end.to);
      },
    });
  };

  const fold = (id: string, shut: boolean) => {
    setFolded((was) => {
      const next = new Set(was);
      if (shut) next.add(id);
      else next.delete(id);
      return next;
    });
  };
  const focusOn = (id: string) => {
    const i = indexOf.get(id);
    const row = plan.row.get(id);
    const el = box.current;
    if (i === undefined || !row) return;
    setActive(id);
    if (el) {
      const x = xOf(row.start);
      if (x < el.scrollLeft || x > el.scrollLeft + el.clientWidth - names - 60)
        el.scrollLeft = Math.max(0, x - 40);
      const y = i * ROW;
      if (y < el.scrollTop) el.scrollTop = y;
      else if (y + ROW > el.scrollTop + el.clientHeight - 60)
        el.scrollTop = y + ROW - el.clientHeight + 60;
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        body.current
          ?.querySelector<HTMLElement>(`[data-task="${CSS.escape(id)}"]`)
          ?.focus({ preventScroll: true }),
      ),
    );
  };
  const press = (event: KeyboardEvent, row: PlanRow<Task>) => {
    const { key } = event;
    const { id, title } = row.task;
    const now = hold.current;
    const carrying = now?.how === "keys" && now.id === id;
    if (key === " " && !carrying) {
      event.preventDefault();
      if (!onChange || row.task.locked) {
        announce(`${title} can't be moved.`);
        return;
      }
      setOpen(null);
      take({ id, how: "keys", to: { start: row.start, end: row.end } });
      announce(
        "Picked up. Use the left and right arrow keys to move it by a day, Shift and the arrow keys to change its length, Space to put it down, Escape to leave it where it was.",
        "assertive",
      );
      return;
    }
    if (carrying && now) {
      if (key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        take(null);
        announce(`${title} stays where it was.`, "assertive");
      } else if (key === " " || key === "Enter") {
        event.preventDefault();
        if (now.verdict.blocked) {
          announce(`It can't go here. ${now.verdict.words.join(", ")}.`, "assertive");
          return;
        }
        take(null);
        still.current = id;
        commit(row, now.to);
      } else if (key === "ArrowLeft" || key === "ArrowRight") {
        event.preventDefault();
        const by = key === "ArrowLeft" ? -1 : 1;
        let { to } = now;
        if (!event.shiftKey) to = shiftDays(to, by, off);
        else if (!row.task.milestone && row.leaves.length === 0) {
          const end = addWorkdays(to.end, by, off);
          if (end >= to.start) to = { start: to.start, end };
        }
        take({ id, how: "keys", to });
        const verdict = hold.current?.verdict;
        announce(
          [wordsOf(to), ...(verdict?.words ?? []), ...(verdict?.also ?? [])].join(". "),
          "assertive",
        );
      }
      return;
    }
    const i = indexOf.get(id) ?? 0;
    const phase = row.leaves.length > 0;
    let next: PlanRow<Task> | undefined;
    if (key === "ArrowDown") next = rows[i + 1];
    else if (key === "ArrowUp") next = rows[i - 1];
    else if (key === "Home") next = rows[0];
    else if (key === "End") next = rows[rows.length - 1];
    else if (key === "ArrowRight") {
      if (phase && folded.has(id)) fold(id, false);
      else if (phase) next = rows[i + 1];
    } else if (key === "ArrowLeft") {
      if (phase && !folded.has(id)) fold(id, true);
      else if (row.task.parent) next = plan.row.get(row.task.parent);
    } else return;
    event.preventDefault();
    if (next) focusOn(next.task.id);
  };

  const act = useRef({ drag, press });
  act.current = { drag, press };
  const onBar = useMemo(
    () => ({
      down: (event: PointerEvent, row: PlanRow<Task>, how: "move" | "start" | "end") =>
        act.current.drag(event, row, how),
      key: (event: KeyboardEvent, row: PlanRow<Task>) => act.current.press(event, row),
      click: (row: PlanRow<Task>) => {
        if (!justDragged()) setOpen(row.task.id);
      },
      focus: (row: PlanRow<Task>) => setActive(row.task.id),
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

  // A link to a task inside a folded phase goes to the phase.
  const visible = (id: string): string | undefined => {
    let at: string | undefined = id;
    let last: string | undefined = id;
    for (; at !== undefined; at = plan.row.get(at)?.task.parent) if (folded.has(at)) last = at;
    return last !== undefined && indexOf.has(last) ? last : undefined;
  };
  const near = held?.id ?? over ?? open;
  const drawn: DrawnLink[] = [];
  const taken = new Set<string>();
  if (!phone)
    for (const link of plan.links) {
      const from = visible(link.from);
      const to = visible(link.to);
      if (!from || !to || from === to || taken.has(`${from} ${to}`)) continue;
      taken.add(`${from} ${to}`);
      const a = plan.row.get(from) as PlanRow<Task>;
      const b = plan.row.get(to) as PlanRow<Task>;
      const i = indexOf.get(from) as number;
      const j = indexOf.get(to) as number;
      if (many && !(inSight(i) || inSight(j) || (i < seen[0] && j > seen[1]))) continue;
      const first = daysOf(a);
      const second = daysOf(b);
      const point = Boolean(b.task.milestone);
      const broken = tooEarly({ ...a, end: first.end }, second.start, point);
      const pointA = Boolean(a.task.milestone);
      drawn.push({
        key: `${from} ${to}`,
        x1: pointA ? xOf(first.start) + one / 2 + 8 : xOf(addDays(first.end, 1)) - 1,
        y1: i * ROW + ROW / 2,
        x2: point ? xOf(second.start) + one / 2 : xOf(second.start),
        y2: j * ROW + ROW / 2,
        half: point ? HALF.milestone : b.leaves.length > 0 ? HALF.phase : HALF.task,
        point,
        look: broken
          ? "broken"
          : near === from || near === to || (chain && a.chain && b.chain)
            ? "strong"
            : "quiet",
      });
    }

  const openRow = open ? (plan.row.get(open) ?? null) : null;
  const tabStop = active && indexOf.has(active) ? active : rows.find((_, i) => inSight(i))?.task.id;
  const nowAt = Date.parse(today);
  const nowX = nowAt >= scale.from && nowAt < scale.to ? scale.x(nowAt) + one / 2 : null;
  const heldRow = held ? indexOf.get(held.id) : undefined;
  const people = plan.rows.some((row) => row.task.owner);
  const count = plan.rows.filter((row) => row.leaves.length === 0 && !row.task.milestone).length;

  if (plan.rows.length === 0)
    return (
      <section aria-label={label} className={cn("min-w-0", className)} ref={frame}>
        <EmptyState size="sm" title="No Tasks Yet" headingLevel={4}>
          Tasks show up here once they have a start and an end.
        </EmptyState>
      </section>
    );

  return (
    <section aria-label={label} className={cn("min-w-0", className)} ref={frame}>
      {!hideToolbar && (
        <ScheduleToolbar
          title={clock.range(plan.start, plan.end)}
          onToday={phone || fitted || nowX === null ? undefined : () => toToday(true)}
          atToday={false}
          views={
            phone
              ? undefined
              : (Object.keys(ZOOMS) as GanttZoom[]).map((each) => ({
                  value: each,
                  label: ZOOMS[each].label,
                }))
          }
          view={zoom}
          onView={(next) => {
            if (givenZoom === undefined) setInnerZoom(next as GanttZoom);
            onZoomChange?.(next as GanttZoom);
          }}
          clock={clock}
          zoneAt={nowAt}
        >
          {toolbar}
          {plan.links.length > 0 && (
            <ToggleButton
              icon={Path}
              pressed={chain}
              onPressedChange={(on) => {
                if (criticalPath === undefined) setInnerChain(on);
                onCriticalPathChange?.(on);
              }}
              {...hint("The tasks that decide the end date")}
            >
              Critical Path
            </ToggleButton>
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
      {phone ? (
        <GanttList
          rows={rows}
          folded={folded}
          onFold={fold}
          chain={chain}
          clock={clock}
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
                className="sticky left-0 z-10 flex shrink-0 items-end justify-between border-schedule-line-strong border-e border-b bg-schedule-background px-3 pb-1.5 type-label-01 text-schedule-text"
                style={{ width: names }}
              >
                <span className="font-medium">Task</span>
                <span className="tabular-nums">{count}</span>
              </div>
              <div className="border-schedule-line-strong border-b bg-schedule-background">
                <TimeRuler
                  scale={scale}
                  clock={clock}
                  today={today}
                  now={nowAt + 43_200_000}
                  flag={held && { x: Math.max(44, xOf(held.to.start)), words: wordsOf(held.to) }}
                  inset={names}
                />
              </div>
            </div>
            <div className="relative" style={{ height, width: names + scale.width }}>
              <div
                ref={body}
                className="absolute inset-y-0"
                style={{ left: names, width: scale.width }}
              >
                {one >= 9 &&
                  scale.days.map(
                    (day) =>
                      off.includes(new Date(day.from).getUTCDay()) && (
                        <span
                          key={day.day}
                          aria-hidden
                          className="absolute inset-y-0 bg-schedule-closed"
                          style={{ left: day.x, width: day.width }}
                        />
                      ),
                  )}
                <RulerLines scale={scale} />
                {rows.map((row, i) =>
                  inSight(i) ? (
                    <div
                      key={row.task.id}
                      aria-hidden
                      className={cn(
                        "absolute inset-x-0 border-schedule-line border-b",
                        heldRow === i && "bg-schedule-slot",
                      )}
                      style={{ top: i * ROW, height: ROW }}
                    />
                  ) : null,
                )}
                {nowX !== null && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 w-px bg-schedule-now"
                    style={{ left: nowX }}
                  />
                )}
                <GanttLinks links={drawn} width={scale.width} height={height} />
                <ul className="m-0 list-none p-0" aria-label={label}>
                  {rows.map((row, i) => {
                    if (!inSight(i)) return null;
                    const days = daysOf(row);
                    return (
                      <GanttBar<Task>
                        key={row.task.id}
                        row={row}
                        start={days.start}
                        end={days.end}
                        phase={
                          row.task.parent ? plan.row.get(row.task.parent)?.task.title : undefined
                        }
                        folded={row.leaves.length > 0 ? folded.has(row.task.id) : undefined}
                        y={i * ROW}
                        height={ROW}
                        half={
                          row.task.milestone
                            ? HALF.milestone
                            : row.leaves.length > 0
                              ? HALF.phase
                              : HALF.task
                        }
                        scale={scale}
                        clock={clock}
                        off={off}
                        chain={chain}
                        held={held?.id === row.task.id}
                        blocked={held?.id === row.task.id && held.verdict.blocked}
                        selected={open === row.task.id}
                        tabStop={tabStop === row.task.id}
                        movable={Boolean(onChange) && !row.task.locked}
                        helpId={helpId}
                        still={still}
                        onOver={setOver}
                        on={onBar}
                      />
                    );
                  })}
                </ul>
                {held &&
                  heldRow !== undefined &&
                  (held.verdict.words.length > 0 || held.verdict.also.length > 0) && (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute z-20 flex w-max flex-col items-start gap-1"
                      style={{
                        ...(xOf(held.to.start) > scale.width - 300
                          ? { right: Math.max(0, scale.width - xOf(addDays(held.to.end, 1))) }
                          : { left: xOf(held.to.start) }),
                        ...(heldRow > rows.length - 4 && heldRow > 2
                          ? { bottom: height - heldRow * ROW - 2 }
                          : { top: (heldRow + 1) * ROW }),
                      }}
                    >
                      {held.verdict.words.length > 0 && (
                        <PlaceProblem
                          words={held.verdict.words}
                          blocked={held.verdict.blocked}
                          className="shadow-overlay"
                        />
                      )}
                      {held.verdict.also.length > 0 && !held.verdict.blocked && (
                        <PlaceProblem
                          words={held.verdict.also}
                          quiet
                          className="bg-schedule-background shadow-overlay"
                        />
                      )}
                    </div>
                  )}
              </div>
              <div
                className="pointer-events-none sticky left-0 z-20 h-full"
                style={{ width: names }}
              >
                {rows.map((row, i) => {
                  if (!inSight(i)) return null;
                  const phase = row.leaves.length > 0;
                  const { id, title, owner } = row.task;
                  return (
                    <div
                      key={id}
                      onPointerEnter={() => setOver(id)}
                      onPointerLeave={() => setOver(null)}
                      className={cn(
                        "pointer-events-auto absolute inset-x-0 flex animate-enter items-center gap-1 border-schedule-line border-b border-e border-e-schedule-line-strong pe-3 reduced-motion:animate-none",
                        near === id ? "bg-schedule-background-hover" : "bg-schedule-background",
                      )}
                      style={{
                        top: i * ROW,
                        height: ROW,
                        paddingInlineStart: 8 + row.level * 18 + (phase ? 0 : 24),
                      }}
                    >
                      {phase && (
                        <Button
                          variant="ghost"
                          size="sm"
                          iconOnly
                          className="size-6 shrink-0"
                          tabIndex={-1}
                          aria-expanded={!folded.has(id)}
                          aria-label={`${folded.has(id) ? "Unfold" : "Fold"} ${title}`}
                          onClick={() => fold(id, !folded.has(id))}
                        >
                          <Icon
                            icon={CaretRight}
                            className={cn(
                              "transition-[rotate] duration-fast-02 reduced-motion:transition-none",
                              !folded.has(id) && "rotate-90",
                            )}
                          />
                        </Button>
                      )}
                      <span
                        className={cn(
                          "min-w-0 flex-1 truncate type-body-compact-01 text-schedule-title",
                          phase && "font-semibold",
                          chain && !row.chain && "text-schedule-text",
                        )}
                        {...hint(title, { whenCut: true })}
                      >
                        {title}
                      </span>
                      {people && owner && width >= 760 && (
                        <span className="flex shrink-0" {...hint(owner.name)}>
                          <Avatar name={owner.name} image={owner.image} size="xs" decorative />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )
      )}
      <p id={helpId} hidden>
        {onChange
          ? "Press Enter for details, or Space to pick it up and move it with the arrow keys."
          : "Press Enter for details."}
      </p>
      <TaskDetails<Task>
        row={openRow}
        plan={plan}
        off={off}
        clock={clock}
        anchor={() =>
          body.current?.querySelector<HTMLElement>(`[data-task="${CSS.escape(open ?? "")}"]`) ??
          null
        }
        onClose={() => setOpen(null)}
        judge={judge}
        onMove={onChange && commit}
      >
        {openRow && renderDetails?.(openRow.task)}
      </TaskDetails>
    </section>
  );
}
