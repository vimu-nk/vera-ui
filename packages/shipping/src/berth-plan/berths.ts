import type { FormatSettings, SchedulePlace } from "@vera-ui/react";
import { type DateValue, MINUTE, readDate, wordsFor } from "@vera-ui/react/kit";
import type { Spot } from "../lib/hand";
import { berthPlanWords } from "../words";

/** A part of the quay with a name. */
export interface Berth {
  id: string;
  /** In Title Case: "Berth 2". */
  name: string;
  /** Meters from the start of the quay. */
  from: number;
  /** Where it ends, in meters. */
  to: number;
  /** The water in front of it at the lowest tide, in meters. */
  depth?: number;
}

export interface Quay {
  /** In meters. */
  length: number;
  /** The places along it, from its start. */
  berths: readonly Berth[];
  /** Meters between bollards. @default 25 */
  bollards?: number;
}

/** A vessel that is alongside, or will be. */
export interface BerthVessel {
  id: string;
  /** "Vera Horizon" */
  name: string;
  /** From end to end, in meters. */
  length: number;
  /** Meters from the start of the quay to the nearest end of the vessel. Without it, she waits for a berth. */
  position?: number;
  /** When she comes alongside, and when she leaves. */
  start: DateValue;
  /** When she leaves. */
  end: DateValue;
  /** Where and when she was planned. Shown as an outline when it is different now. */
  planned?: { start: DateValue; end: DateValue; position: number };
  /** A light block is still to come, a solid one is alongside or has been. @default "expected" */
  state?: "expected" | "actual";
  /** "612W" */
  voyage?: string;
  /** The name of the service: "Asia Europe 2". */
  service?: string;
  /** How deep she lies when she comes in, in meters. */
  draft?: number;
  /** How deep she lies when she leaves. @default the same */
  draftOut?: number;
  /** The side at the quay, which says where her bow points. @default "port" */
  side?: "port" | "starboard";
  /** Cranes that work on her at once. */
  cranes?: number;
  /** Containers to move on and off. */
  moves?: number;
  /** Cannot be moved. */
  locked?: boolean;
}

/** A part of the quay that cannot be used for a while. */
export interface QuayClosure {
  id: string;
  /** Meters from the start of the quay. */
  from: number;
  /** Where it ends, in meters. */
  to: number;
  /** From when. */
  start: DateValue;
  /** Until when. */
  end: DateValue;
  /** "Crane Rail Repair" */
  label: string;
}

export interface Tide {
  /** High and low water, or readings in between. */
  levels: readonly { at: DateValue; height: number }[];
  /** The shallowest part of the way in, in meters at height 0. */
  channel: number;
}

export interface BerthPlace {
  position: number;
  start: DateValue;
  end: DateValue;
}

/** What a berth plan checks a place against. */
export interface BerthRules {
  /** How long the quay is, and its berths. */
  quay: Quay;
  /** Parts that can't be used for a while. */
  closures?: readonly QuayClosure[];
  /** High and low water, for vessels that need deep water. */
  tide?: Tide;
  /** Meters to keep free between two vessels. @default 15 */
  clearance?: number;
  /** Meters of water to keep under a vessel. @default 1 */
  underKeel?: number;
}

const at = (value: DateValue) => readDate(value).getTime();
const short = (n: number) => Math.round(n * 10) / 10;

/** The height of the water at a moment. Between high and low water it follows a smooth curve. */
export function tideAt(tide: Tide, moment: number): number | null {
  const { levels } = tide;
  for (let i = 1; i < levels.length; i += 1) {
    const a = levels[i - 1] as Tide["levels"][number];
    const b = levels[i] as Tide["levels"][number];
    const from = at(a.at);
    const to = at(b.at);
    if (moment < from || moment > to) continue;
    const share = (1 - Math.cos((Math.PI * (moment - from)) / Math.max(1, to - from))) / 2;
    return a.height + (b.height - a.height) * share;
  }
  return null;
}

/** When there is enough water in the channel for a vessel that lies this deep. */
export function tideWindows(
  tide: Tide,
  draft: number,
  underKeel = 1,
): { from: number; to: number }[] {
  const first = tide.levels[0];
  const last = tide.levels[tide.levels.length - 1];
  if (!first || !last) return [];
  const step = 10 * MINUTE;
  const windows: { from: number; to: number }[] = [];
  let open: number | null = null;
  const end = at(last.at);
  for (let t = at(first.at); t <= end; t += step) {
    const enough = tide.channel + (tideAt(tide, t) ?? 0) >= draft + underKeel;
    if (enough && open === null) open = t;
    if (!enough && open !== null) {
      windows.push({ from: open, to: t });
      open = null;
    }
  }
  if (open !== null) windows.push({ from: open, to: end });
  return windows;
}

/** The berths a vessel lies in front of. */
export const berthsAt = (quay: Quay, position: number, length: number): Berth[] =>
  quay.berths.filter((each) => position < each.to && position + length > each.from);

/** The berth that has most of her. */
export function berthOf(quay: Quay, position: number, length: number): Berth | undefined {
  const part = (each: Berth) =>
    Math.min(each.to, position + length) - Math.max(each.from, position);
  return berthsAt(quay, position, length).sort((a, b) => part(b) - part(a))[0];
}

export const spotOf = (vessel: BerthVessel): Spot => ({
  from: at(vessel.start),
  to: at(vessel.end),
  row: vessel.position ?? 0,
});

/** The meters between two vessels, or null when they are never there at the same time. */
function gapBetween(vessel: BerthVessel, spot: Spot, other: BerthVessel): number | null {
  if (other.id === vessel.id || other.position === undefined) return null;
  const there = spotOf(other);
  if (there.from >= spot.to || there.to <= spot.from) return null;
  return Math.max(there.row - (spot.row + vessel.length), spot.row - (there.row + other.length));
}

/** Whether another vessel lies in the same meters at the same time. */
export const overlapsAny = (vessel: BerthVessel, spot: Spot, others: readonly BerthVessel[]) =>
  others.some((other) => (gapBetween(vessel, spot, other) ?? 0) < 0);

/**
 * What is wrong with a place at the quay, in short sentences, the worst first. The words are
 * English, unless you give the settings from `useFormat`.
 */
export function berthProblems(
  vessel: BerthVessel,
  spot: Spot,
  others: readonly BerthVessel[],
  { quay, closures = [], tide, clearance = 15, underKeel = 1 }: BerthRules,
  time: (at: number) => string,
  settings?: FormatSettings,
): string[] {
  const words = wordsFor("berthPlan", berthPlanWords, settings);
  const found: string[] = [];
  const end = spot.row + vessel.length;
  const close: string[] = [];
  for (const other of others) {
    const gap = gapBetween(vessel, spot, other);
    if (gap === null) continue;
    if (gap < 0) found.push(words.overlaps(other.name));
    else if (gap < clearance) close.push(words.tooClose(String(short(gap)), other.name));
  }
  for (const closure of closures)
    if (
      closure.from < end &&
      closure.to > spot.row &&
      at(closure.start) < spot.to &&
      at(closure.end) > spot.from
    )
      found.push(words.closedFor(closure.label));
  const deepest = Math.max(vessel.draft ?? 0, vessel.draftOut ?? 0);
  if (deepest > 0) {
    const shallow = berthsAt(quay, spot.row, vessel.length)
      .filter((each) => each.depth !== undefined && each.depth < deepest + underKeel)
      .sort((a, b) => (a.depth ?? 0) - (b.depth ?? 0))[0];
    if (shallow)
      found.push(
        words.tooShallow(shallow.name, String(short(deepest + underKeel - (shallow.depth ?? 0)))),
      );
  }
  if (tide && vessel.draft !== undefined) {
    const pass = (moment: number, draft: number, say: typeof words.tooLowToArrive) => {
      const height = tideAt(tide, moment);
      if (height === null || tide.channel + height >= draft + underKeel) return;
      const next = tideWindows(tide, draft, underKeel).find((each) => each.to > moment);
      found.push(say(time(moment), next && time(next.from)));
    };
    if (vessel.state !== "actual") pass(spot.from, vessel.draft, words.tooLowToArrive);
    pass(spot.to, vessel.draftOut ?? vessel.draft, words.tooLowToLeave);
  }
  return [...found, ...close];
}

/**
 * The first places at the quay with nothing wrong, soonest first, at most one for each berth.
 * Give it to an Unplanned List as `suggest`.
 */
export function findBerths(
  vessel: BerthVessel,
  others: readonly BerthVessel[],
  rules: BerthRules,
  { count = 3, days = 5, step = 60 }: { count?: number; days?: number; step?: number } = {},
): (BerthPlace & { berth: Berth })[] {
  const found: (BerthPlace & { berth: Berth })[] = [];
  const length = at(vessel.end) - at(vessel.start);
  const every = rules.quay.bollards ?? 25;
  const time = () => "";
  for (let n = 0; n * step <= days * 1440 && found.length < count; n += 1) {
    const from = at(vessel.start) + n * step * MINUTE;
    for (let row = 0; row + vessel.length <= rules.quay.length; row += every) {
      const spot = { from, to: from + length, row };
      const berth = berthOf(rules.quay, row, vessel.length);
      if (!berth || found.some((each) => each.berth.id === berth.id)) continue;
      if (berthProblems(vessel, spot, others, rules, time).length > 0) continue;
      found.push({ berth, position: row, start: new Date(spot.from), end: new Date(spot.to) });
      if (found.length === count) break;
    }
  }
  return found;
}

/**
 * The place an Unplanned List gives, as meters and times: its row is the id of a berth. With the
 * other vessels it finds a free spot inside that berth. Without one it is the start of the berth,
 * and `berthProblems` says what is wrong there.
 */
export function placeInBerth(
  rules: BerthRules,
  vessel: BerthVessel,
  place: SchedulePlace,
  others: readonly BerthVessel[] = [],
): BerthPlace | null {
  const berth = rules.quay.berths.find((each) => each.id === place.resource);
  if (!berth) return null;
  const { start, end } = place;
  const last = rules.quay.length - vessel.length;
  for (let row = berth.from; row <= last && row < berth.to; row += 5) {
    if (berthOf(rules.quay, row, vessel.length)?.id !== berth.id) continue;
    const spot = { from: at(start), to: at(end), row };
    if (berthProblems(vessel, spot, others, rules, () => "").length === 0)
      return { position: row, start, end };
  }
  return { position: Math.max(0, Math.min(last, berth.from)), start, end };
}
