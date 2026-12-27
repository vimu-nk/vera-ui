import type { AvatarImage } from "../avatar/avatar";
import { toInstant } from "../lib/time";
import { addDays } from "../schedule/time-scale";
import type { TagColor } from "../tag/tag";
import { shiftScheduleWords } from "./words";

export interface ShiftPerson {
  id: string;
  name: string;
  description?: string;
  image?: AvatarImage;
  /** Hours in their contract for one week. */
  contract?: number;
}

export interface PlannedShift {
  id: string;
  /** Nobody yet: an open shift. */
  person: string | null;
  /** The day it starts, "2026-12-23". */
  day: string;
  /** "22:00" */
  from: string;
  /** "06:00". Before the start means the next day. */
  to: string;
  /** The pattern it came from, which gives it a name and a color. */
  pattern?: string;
  /** Something to know about this one: "Opens the store". */
  note?: string;
}

/** A shift that comes back all the time, ready to be used. */
export interface ShiftPattern {
  id: string;
  /** In Title Case: "Early". */
  name: string;
  /** When it starts: "06:00". */
  from: string;
  /** When it ends. Earlier than the start means the next day. */
  to: string;
  color?: TagColor;
  /** Unpaid minutes. */
  breakMinutes?: number;
}

export interface ShiftLeave {
  id: string;
  /** The `id` of the person who is away. */
  person: string;
  /** In Title Case: "Vacation". */
  name: string;
  /** The first day of it, "2026-12-28". */
  from: string;
  /** The last day of it. */
  to: string;
}

const HOUR = 3_600_000;

/** The two moments of a shift. A night shift ends on the next day. */
export function shiftSpan(
  shift: Pick<PlannedShift, "day" | "from" | "to">,
  timeZone?: string,
): { from: number; to: number } {
  const night = shift.to <= shift.from;
  return {
    from: toInstant(shift.day, shift.from, timeZone).getTime(),
    to: toInstant(night ? addDays(shift.day, 1) : shift.day, shift.to, timeZone).getTime(),
  };
}

/** Paid hours of a shift. */
export function shiftHours(
  shift: Pick<PlannedShift, "day" | "from" | "to" | "pattern">,
  patterns: readonly ShiftPattern[],
  timeZone?: string,
): number {
  const { from, to } = shiftSpan(shift, timeZone);
  const rest = patterns.find((each) => each.id === shift.pattern)?.breakMinutes ?? 0;
  return Math.max(0, (to - from) / HOUR - rest / 60);
}

/**
 * What is wrong with a shift for one person, in short sentences. For another language than
 * English, give it your own words last.
 */
export function shiftProblems(
  shift: PlannedShift,
  shifts: readonly PlannedShift[],
  leave: readonly ShiftLeave[],
  { minRest = 11, timeZone }: { minRest?: number; timeZone?: string } = {},
  say: typeof shiftScheduleWords = shiftScheduleWords,
): string[] {
  if (!shift.person) return [];
  const words: string[] = [];
  const away = leave.find(
    (each) => each.person === shift.person && each.from <= shift.day && each.to >= shift.day,
  );
  if (away) words.push(say.onLeave(away.name));
  const span = shiftSpan(shift, timeZone);
  let rest = Number.POSITIVE_INFINITY;
  let overlaps = false;
  for (const other of shifts) {
    if (other.id === shift.id || other.person !== shift.person) continue;
    if (other.day < addDays(shift.day, -2) || other.day > addDays(shift.day, 2)) continue;
    const at = shiftSpan(other, timeZone);
    if (at.from < span.to && at.to > span.from) overlaps = true;
    else {
      const gap = at.from >= span.to ? at.from - span.to : span.from - at.to;
      // Two parts of one day are a split shift, not a short night.
      if (gap > 4 * HOUR) rest = Math.min(rest, gap);
    }
  }
  if (overlaps) words.push(say.overlaps);
  const hours = rest / HOUR;
  if (hours < minRest) words.push(say.shortRest(Math.round(hours * 10) / 10, minRest));
  return words;
}
