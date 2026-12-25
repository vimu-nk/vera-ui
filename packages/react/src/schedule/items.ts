import type { IconComponent } from "../icon/icon";
import { type DateValue, isDayOnly, readDate, toDay } from "../lib/time";
import type { TagColor } from "../tag/tag";
import { addDays, atHour, MINUTE } from "./time-scale";

/** What a save gives back: nothing when it is done at once, a promise when it takes a while. */
// biome-ignore lint/suspicious/noConfusingVoidType: a handler that returns nothing is fine
export type Saving = void | Promise<unknown>;

export type ScheduleState = "expected" | "actual";

/** One thing on a calendar, a schedule or a schedule. */
export interface ScheduleItem {
  id: string;
  /** In Title Case: "Brake Check". */
  title: string;
  /** A moment with its offset, or a plain day ("2026-12-27") for something that lasts all day. */
  start: DateValue;
  /** When it ends. For plain days this is the last day of it. */
  end: DateValue;
  /** The row it is on: the id of a person, a vehicle, a room or a bay. */
  resource?: string;
  /** A second line, where there is room: "PEN-9670". */
  note?: string;
  /** Tells kinds apart. Red and yellow are better kept for what needs attention. @default "blue" */
  color?: TagColor;
  icon?: IconComponent;
  /** A light bar is still to come, a solid one is under way or done. @default "expected" */
  state?: ScheduleState;
  /** Where it was planned. Shown as an outline when it is somewhere else now. */
  planned?: { start: DateValue; end: DateValue; resource?: string };
  /** Minutes on the road before and after it. */
  travel?: { before?: number; after?: number };
  /** Cannot be moved. */
  locked?: boolean;
}

/** Where something is, or goes. Plain days stay plain days, moments are dates. */
export interface SchedulePlace {
  start: DateValue;
  end: DateValue;
  resource?: string;
}

export interface ScheduleChange<Item extends ScheduleItem = ScheduleItem> extends SchedulePlace {
  item: Item;
}

export interface Span {
  from: number;
  to: number;
}

export const isAllDay = (item: { start: DateValue }): boolean => isDayOnly(item.start);

/** The moments something starts and ends in a place. All-day things fill whole days there. */
export function spanOf(place: { start: DateValue; end: DateValue }, timeZone?: string): Span {
  if (isDayOnly(place.start)) {
    const last = isDayOnly(place.end) ? place.end : toDay(readDate(place.end), timeZone);
    return { from: atHour(place.start, 0, timeZone), to: atHour(last, 24, timeZone) };
  }
  const from = readDate(place.start).getTime();
  return { from, to: Math.max(from + MINUTE, readDate(place.end).getTime()) };
}

/** Writes two moments the way the item itself does: as days or as dates. */
export function placeAt(
  item: ScheduleItem,
  span: Span,
  resource: string | undefined,
  timeZone?: string,
): SchedulePlace {
  if (!isAllDay(item))
    return { start: new Date(span.from), end: new Date(span.to), resource: resource };
  const start = toDay(span.from, timeZone);
  const last = toDay(span.to - 1, timeZone);
  // biome-ignore lint/complexity/useMathMinMax: these are days as text, not numbers
  return { start, end: last < start ? start : last, resource };
}

/** The first and the last plain day something touches. */
export function daysOf(
  item: { start: DateValue; end: DateValue },
  timeZone?: string,
): { first: string; last: string } {
  const { from, to } = spanOf(item, timeZone);
  return { first: toDay(from, timeZone), last: toDay(to - 1, timeZone) };
}

export interface Lane<Item> {
  item: Item;
  span: Span;
  lane: number;
  /** How many lanes the things it touches need together. */
  of: number;
  /** What it overlaps. */
  clashes: readonly Item[];
}

/** Gives things that overlap a lane of their own, so nothing hides behind another. */
export function toLanes<Item>(
  items: readonly Item[],
  span: (item: Item) => Span,
): { placed: Lane<Item>[]; lanes: number } {
  const sorted = items
    .map((item) => ({ item, span: span(item) }))
    .sort((a, b) => a.span.from - b.span.from || b.span.to - a.span.to);
  const placed: Lane<Item>[] = [];
  let cluster: Lane<Item>[] = [];
  let ends: number[] = [];
  let until = Number.NEGATIVE_INFINITY;
  let most = 1;
  const close = () => {
    for (const each of cluster) {
      each.of = ends.length;
      each.clashes = cluster
        .filter(
          (other) =>
            other !== each && other.span.from < each.span.to && other.span.to > each.span.from,
        )
        .map((other) => other.item);
    }
    most = Math.max(most, ends.length);
    cluster = [];
    ends = [];
  };
  for (const { item, span: at } of sorted) {
    if (at.from >= until) close();
    let lane = ends.findIndex((end) => end <= at.from);
    if (lane < 0) lane = ends.length;
    ends[lane] = at.to;
    until = cluster.length === 0 ? at.to : Math.max(until, at.to);
    const one: Lane<Item> = { item, span: at, lane, of: 1, clashes: [] };
    cluster.push(one);
    placed.push(one);
  }
  close();
  return { placed, lanes: most };
}

/**
 * Makes room for one thing by moving the ones it runs into, and the ones those run into. Locked
 * things stay where they are. Returns only what has to move.
 */
export function pushAlong<Item extends ScheduleItem>(
  others: readonly Item[],
  moved: Span,
  timeZone?: string,
): { item: Item; span: Span }[] {
  const waiting = others
    .filter((item) => !item.locked && !isAllDay(item))
    .map((item) => ({ item, span: spanOf(item, timeZone) }))
    .sort((a, b) => a.span.from - b.span.from);
  const fixed = others
    .filter((item) => item.locked)
    .map((item) => spanOf(item, timeZone))
    .sort((a, b) => a.from - b.from);
  const pushed: { item: Item; span: Span }[] = [];
  let edge = moved;
  for (const { item, span } of waiting) {
    if (span.from >= edge.to || span.to <= moved.from) continue;
    const length = span.to - span.from;
    let from = edge.to;
    for (const wall of fixed) if (from < wall.to && from + length > wall.from) from = wall.to;
    const next = { from, to: from + length };
    pushed.push({ item, span: next });
    edge = next;
  }
  return pushed;
}

/** Every plain day from one to another, both included. */
export function eachDay(first: string, last: string): string[] {
  const days: string[] = [];
  for (let day = first; day <= last && days.length < 3700; day = addDays(day, 1)) days.push(day);
  return days;
}
