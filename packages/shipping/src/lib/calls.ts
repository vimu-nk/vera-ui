import type { DateValue } from "@vera-ui/react";
import { readDate } from "@vera-ui/react/kit";
import { shippingWords } from "../words";
import type { Port } from "./cargo";
import { roughly } from "./write";

/** A moment as it was planned, and as it is expected or happened. */
export interface CallTime {
  /** When it should happen. */
  planned: DateValue;
  /** The latest estimate. Falls back to the plan. */
  expected?: DateValue;
  /** When it really happened. */
  actual?: DateValue;
}

export interface PortCall extends Port {
  /** When she comes alongside. */
  arrive: CallTime;
  /** When she leaves. */
  depart: CallTime;
  /** Where the port is, "America/New_York": schedules are read in the port's own time. */
  timeZone?: string;
  /** The part of the port, such as Terminal 18. */
  terminal?: string;
  /** Left out of this voyage. */
  skipped?: boolean;
  /** Why it is late or left out: "Berth congestion". */
  reason?: string;
}

export type CallState = "done" | "here" | "next" | "later" | "skipped";
export type CallTone = "good" | "warn" | "bad";

/** One call, read against the plan. */
export interface ReadCall<Call extends PortCall = PortCall> {
  /** Its place in the voyage, as text. */
  id: string;
  call: Call;
  /** When she arrives and leaves: what happened, else what is expected, else the plan. */
  arrive: number;
  depart: number;
  /** Milliseconds after the plan. Below zero is early. */
  late: number;
  state: CallState;
  tone: CallTone;
  /** "On Time", "6 h Late", "Skipped" */
  words: string;
  onTime: boolean;
}

const HOUR = 3_600_000;
export const momentOf = (value: DateValue) => readDate(value).getTime();
export const latest = (time: CallTime) => momentOf(time.actual ?? time.expected ?? time.planned);

/** "On Time", "6 h Late" or "2 h Early", and how serious that is. */
export function lateness(
  late: number,
  { onTimeWithin = 2, lateFrom = 24 }: { onTimeWithin?: number; lateFrom?: number } = {},
  words = shippingWords,
): { tone: CallTone; words: string; onTime: boolean } {
  const size = Math.abs(late) / HOUR;
  return {
    tone: size <= onTimeWithin || late < 0 ? "good" : size < lateFrom ? "warn" : "bad",
    words:
      size <= onTimeWithin
        ? words.onTime
        : (late > 0 ? words.late : words.early)(roughly(late, words)),
    onTime: size <= onTimeWithin,
  };
}

/** Reads the calls of a voyage in order: which are done, which is next, and how late each is. */
export function readCalls<Call extends PortCall>(
  calls: readonly Call[],
  limits?: { onTimeWithin?: number; lateFrom?: number },
  words = shippingWords,
): ReadCall<Call>[] {
  const nextUp = calls.findIndex(
    (call) => !call.skipped && call.arrive.actual === undefined && call.depart.actual === undefined,
  );
  return calls.map((call, i) => {
    const arrive = latest(call.arrive);
    const late = arrive - momentOf(call.arrive.planned);
    const state: CallState = call.skipped
      ? "skipped"
      : call.depart.actual !== undefined
        ? "done"
        : call.arrive.actual !== undefined
          ? "here"
          : i === nextUp
            ? "next"
            : "later";
    const read = lateness(late, limits, words);
    return {
      id: String(i),
      call,
      arrive,
      depart: latest(call.depart),
      late,
      state,
      ...read,
      words: state === "skipped" ? words.skipped : read.words,
    };
  });
}

/**
 * How far she is, counted in calls: 2.5 is halfway between the third and the fourth. Skipped
 * ports on the way are passed like the others.
 */
export function wayMade(
  read: readonly ReadCall[],
  now: number,
): { made: number; sailing: boolean } {
  const reached = read.findLastIndex((stop) => stop.state === "done" || stop.state === "here");
  if (reached < 0) return { made: 0, sailing: false };
  const from = read[reached] as ReadCall;
  const next = read.findIndex((stop) => stop.state === "next");
  if (from.state === "here" || next < 0) return { made: reached, sailing: false };
  const to = read[next] as ReadCall;
  const share = Math.max(
    0.06,
    Math.min(0.94, (now - from.depart) / Math.max(1, to.arrive - from.depart)),
  );
  return { made: reached + share * (next - reached), sailing: true };
}
