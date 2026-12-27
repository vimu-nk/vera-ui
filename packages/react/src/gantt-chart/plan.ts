import type { ReactNode } from "react";
import type { AvatarImage } from "../avatar/avatar";
import type { IconComponent } from "../icon/icon";
import { daysBetween } from "../lib/time";
import { addDays, earlier, later, type TimeScale, weekdayOf } from "../schedule/time-scale";
import type { TagColor } from "../tag/tag";

/** Something to finish first, and the working days to leave after it. */
export interface GanttLink {
  id: string;
  /** Working days between the two, such as concrete that has to dry. @default 0 */
  gap?: number;
}

/** One task, a phase that holds tasks, or a milestone. */
export interface GanttTask {
  id: string;
  /** In Title Case: "Site Survey". */
  title: string;
  /** The first day, "2026-12-23". A phase takes its days from its tasks. */
  start?: string;
  /** The last day of it. Leave it out for a milestone. */
  end?: string;
  /** The phase it belongs to. */
  parent?: string;
  /** What must be finished before it starts. */
  after?: readonly (string | GanttLink)[];
  /** How much of it is done, from 0 to 100. */
  progress?: number;
  /** A moment that matters instead of work that takes time. */
  milestone?: boolean;
  /** Where it was in the original plan. */
  planned?: { start: string; end: string };
  /** Who does it. */
  owner?: { name: string; image?: AvatarImage };
  /** @default "blue" */
  color?: TagColor;
  icon?: IconComponent;
  /** A sentence for the details. */
  note?: ReactNode;
  /** Cannot be moved. */
  locked?: boolean;
}

export interface Days {
  start: string;
  end: string;
}

export interface GanttChange<Task extends GanttTask = GanttTask> extends Days {
  task: Task;
}

/** The days nobody works, 0 for Sunday to 6 for Saturday. */
export type DaysOff = readonly number[];

const isOff = (day: string, off: DaysOff) => off.length < 7 && off.includes(weekdayOf(day));

/** That day, or the next one people work. */
export function workday(day: string, off: DaysOff, way: 1 | -1 = 1): string {
  let at = day;
  while (isOff(at, off)) at = addDays(at, way);
  return at;
}

/** So many working days later, or earlier. */
export function addWorkdays(day: string, by: number, off: DaysOff): string {
  let at = workday(day, off, by < 0 ? -1 : 1);
  for (let left = Math.abs(by); left > 0; left -= 1)
    at = workday(addDays(at, by < 0 ? -1 : 1), off, by < 0 ? -1 : 1);
  return at;
}

/** How many working days there are from one day to another, both included. */
export function countWorkdays(start: string, end: string, off: DaysOff): number {
  const all = daysBetween(start, end) + 1;
  if (all <= 0) return 0;
  const weeks = Math.floor(all / 7);
  let count = weeks * (7 - new Set(off).size);
  for (let day = addDays(start, weeks * 7); day <= end; day = addDays(day, 1))
    if (!isOff(day, off)) count += 1;
  return count;
}

const linksOf = (task: GanttTask): GanttLink[] =>
  (task.after ?? []).map((each) => (typeof each === "string" ? { id: each } : each));

/** One line of the chart. */
export interface PlanRow<Task extends GanttTask> {
  task: Task;
  start: string;
  end: string;
  level: number;
  /** The tasks of a phase, at every depth. Empty for a task. */
  leaves: readonly string[];
  /** Done, from 0 to 100. A phase counts longer tasks for more. */
  progress: number;
  /** Working days it can slip before the end date moves. */
  spare: number;
  /** One of the tasks that decide the end date. */
  chain: boolean;
  /** The titles of what must be finished first, but is not by then. */
  early: readonly Task[];
}

export interface Plan<Task extends GanttTask> {
  rows: readonly PlanRow<Task>[];
  row: ReadonlyMap<string, PlanRow<Task>>;
  start: string;
  end: string;
  /** Every link between two tasks. */
  links: readonly { from: string; to: string; gap: number }[];
}

/** True when something starts before what it waits for is finished. Milestones take no time. */
export const tooEarly = (
  first: Pick<PlanRow<GanttTask>, "task" | "end">,
  start: string,
  milestone?: boolean,
): boolean => (milestone || first.task.milestone ? first.end > start : first.end >= start);

/** Puts tasks under their phases and works out what decides the end date. */
export function makePlan<Task extends GanttTask>(tasks: readonly Task[], off: DaysOff): Plan<Task> {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const children = new Map<string | undefined, Task[]>();
  for (const task of tasks) {
    const parent = task.parent !== undefined && byId.has(task.parent) ? task.parent : undefined;
    const list = children.get(parent);
    if (list) list.push(task);
    else children.set(parent, [task]);
  }
  const rows: PlanRow<Task>[] = [];
  const row = new Map<string, PlanRow<Task>>();
  const visit = (task: Task, level: number): PlanRow<Task> | undefined => {
    const below = children.get(task.id);
    const at = rows.length;
    if (!below) {
      if (!task.start) return;
      const start = task.start;
      const end = task.milestone || !task.end || task.end < start ? start : task.end;
      const one: PlanRow<Task> = {
        task,
        start,
        end,
        level,
        leaves: [],
        progress: task.progress ?? 0,
        spare: 0,
        chain: false,
        early: [],
      };
      rows.push(one);
      row.set(task.id, one);
      return one;
    }
    const leaves: PlanRow<Task>[] = [];
    const ids: string[] = [];
    for (const child of below) {
      const one = visit(child, level + 1);
      if (!one) continue;
      leaves.push(one);
      if (one.leaves.length > 0) ids.push(...one.leaves);
      else ids.push(one.task.id);
    }
    if (leaves.length === 0) return;
    const start = leaves.reduce(
      (least, each) => earlier(least, each.start),
      leaves[0]?.start as string,
    );
    const end = leaves.reduce((most, each) => later(most, each.end), leaves[0]?.end as string);
    let work = 0;
    let done = 0;
    for (const id of ids) {
      const leaf = row.get(id) as PlanRow<Task>;
      if (leaf.task.milestone) continue;
      const days = countWorkdays(leaf.start, leaf.end, off);
      work += days;
      done += days * leaf.progress;
    }
    const phase: PlanRow<Task> = {
      task,
      start,
      end,
      level,
      leaves: ids,
      progress: work ? Math.round(done / work) : 0,
      spare: 0,
      chain: false,
      early: [],
    };
    rows.splice(at, 0, phase);
    row.set(task.id, phase);
    return phase;
  };
  for (const task of children.get(undefined) ?? []) visit(task, 0);

  // A link to a phase waits for the last of its tasks.
  const links: { from: string; to: string; gap: number }[] = [];
  const next = new Map<string, { to: string; gap: number }[]>();
  for (const each of rows) {
    for (const link of linksOf(each.task)) {
      const before = row.get(link.id);
      if (!before || before === each) continue;
      const gap = link.gap ?? 0;
      links.push({ from: link.id, to: each.task.id, gap });
      if (tooEarly(before, each.start, each.task.milestone))
        each.early = [...each.early, before.task];
      const froms = before.leaves.length > 0 ? before.leaves : [link.id];
      const tos = each.leaves.length > 0 ? each.leaves : [each.task.id];
      for (const from of froms)
        next.set(from, [...(next.get(from) ?? []), ...tos.map((to) => ({ to, gap }))]);
    }
  }

  const start = rows.reduce((least, each) => earlier(least, each.start), rows[0]?.start ?? "");
  const end = rows.reduce((most, each) => later(most, each.end), rows[0]?.end ?? "");
  // Backwards from the end: the latest day each task can finish without moving it.
  const latest = new Map<string, number>();
  const busy = new Set<string>();
  const spareOf = (id: string): number => {
    const known = latest.get(id);
    if (known !== undefined) return known;
    const each = row.get(id) as PlanRow<Task>;
    let spare = countWorkdays(each.end, end, off) - (isOff(each.end, off) ? 0 : 1);
    // Links that run in a circle must not run forever.
    if (busy.has(id)) return spare;
    busy.add(id);
    for (const { to, gap } of next.get(id) ?? []) {
      const after = row.get(to) as PlanRow<Task>;
      const between = countWorkdays(addDays(each.end, 1), addDays(after.start, -1), off) - gap;
      spare = Math.min(spare, Math.max(0, between) + spareOf(to));
    }
    busy.delete(id);
    latest.set(id, Math.max(0, spare));
    return Math.max(0, spare);
  };
  for (const each of rows) {
    if (each.leaves.length > 0) continue;
    each.spare = spareOf(each.task.id);
    each.chain = each.spare === 0;
  }
  for (const each of rows) {
    if (each.leaves.length === 0) continue;
    const spares = each.leaves.map((id) => row.get(id)?.spare ?? 0);
    each.spare = Math.min(...spares);
    each.chain = each.spare === 0;
  }
  return { rows, row, start, end, links };
}

/** Moves a task, or all tasks of a phase, and everything that then would start too early. */
export function moveAlong<Task extends GanttTask>(
  plan: Plan<Task>,
  id: string,
  to: Days,
  off: DaysOff,
  /** Tasks after it make room. */
  ripple: boolean,
): { moved: Map<string, Days>; pushed: string[] } {
  const moved = new Map<string, Days>();
  const mine = plan.row.get(id);
  if (!mine) return { moved, pushed: [] };
  if (mine.leaves.length === 0) moved.set(id, to);
  else {
    const by =
      to.start >= mine.start
        ? countWorkdays(mine.start, to.start, off) - 1
        : 1 - countWorkdays(to.start, mine.start, off);
    for (const leaf of mine.leaves) {
      const each = plan.row.get(leaf) as PlanRow<Task>;
      if (!each.task.locked) moved.set(leaf, shiftDays(each, by, off));
    }
  }
  const own = new Set(moved.keys());
  if (!ripple) return { moved, pushed: [] };
  const daysOf = (key: string): Days => {
    const each = plan.row.get(key) as PlanRow<Task>;
    if (each.leaves.length === 0) return moved.get(key) ?? each;
    const all = each.leaves.map(daysOf);
    return {
      start: all.reduce((least, one) => earlier(least, one.start), all[0]?.start as string),
      end: all.reduce((most, one) => later(most, one.end), all[0]?.end as string),
    };
  };
  const before = (key: string) => daysOf(key).end;
  // Each round pushes what the last one ran into. More rounds than links means a circle.
  for (let round = 0; round <= plan.links.length; round += 1) {
    let still = true;
    for (const { from, to: after, gap } of plan.links) {
      const target = plan.row.get(after) as PlanRow<Task>;
      const was = plan.row.get(from) as PlanRow<Task>;
      const end = before(from);
      // Only what this move makes late: a link that was broken before stays as it is.
      if (end <= was.end) continue;
      const point = target.task.milestone || was.task.milestone;
      const first = point && gap === 0 ? end : addWorkdays(workday(addDays(end, 1), off), gap, off);
      const now = daysOf(after);
      if (now.start >= first) continue;
      const by = countWorkdays(now.start, first, off) - (isOff(now.start, off) ? 0 : 1);
      for (const leaf of target.leaves.length > 0 ? target.leaves : [after]) {
        const each = plan.row.get(leaf) as PlanRow<Task>;
        if (each.task.locked || own.has(leaf)) continue;
        moved.set(leaf, shiftDays(moved.get(leaf) ?? each, by, off));
        still = false;
      }
    }
    if (still) break;
  }
  return { moved, pushed: [...moved.keys()].filter((key) => !own.has(key)) };
}

/** The same number of working days, so many working days later or earlier. */
export function shiftDays({ start, end }: Days, by: number, off: DaysOff): Days {
  const length = Math.max(1, countWorkdays(start, end, off));
  const first = by === 0 ? workday(start, off) : addWorkdays(start, by, off);
  return { start: first, end: addWorkdays(first, length - 1, off) };
}

const DAY = 86_400_000;

/** A ruler for plain days: every day is as wide as the next one, whatever the clocks do. */
export function dayScale(from: string, count: number, one: number): TimeScale {
  const zero = Date.parse(from);
  const width = count * one;
  return {
    days: Array.from({ length: count }, (_, i) => ({
      day: addDays(from, i),
      from: zero + i * DAY,
      to: zero + (i + 1) * DAY,
      x: i * one,
      width: one,
    })),
    from: zero,
    to: zero + count * DAY,
    width,
    timeZone: "UTC",
    x: (at) => Math.max(0, Math.min(width, ((at - zero) / DAY) * one)),
    at: (x) => zero + (Math.max(0, Math.min(width, x)) / one) * DAY,
    shows: (a, b) => a < zero + count * DAY && b > zero,
  };
}
