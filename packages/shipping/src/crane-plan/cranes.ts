import type { FormatSettings } from "@vera-ui/react";
import { type DateValue, readDate, wordsFor } from "@vera-ui/react/kit";
import type { Spot } from "../lib/hand";
import { cranePlanWords } from "../words";

export type CraneColor = "blue" | "teal" | "purple" | "orange" | "magenta" | "green";

/** A crane on the quay. */
export interface PlannedCrane {
  id: string;
  /** "QC 04" */
  name: string;
  /** @default one after the other, so neighbors differ */
  color?: CraneColor;
  /** When it cannot work: "Spreader Repair". */
  away?: readonly { start: DateValue; end: DateValue; label: string }[];
}

/** One crane on one bay, from start to end. */
export interface CraneJob {
  id: string;
  /** The id of the crane. */
  crane: string;
  /** The bay as on the Bay Plan: 14. */
  bay: number;
  /** When it begins. */
  start: DateValue;
  /** When it is done. */
  end: DateValue;
  /** Containers to move. */
  moves?: number;
  /** How many are done. */
  done?: number;
  /** What it does: "Unload Deck", "Load Hold". */
  work?: string;
  /** When and where it was planned. Shown as an outline when it's different now. */
  planned?: { start: DateValue; end: DateValue; bay: number };
  /** A light bar is still to come, a solid one is under way or done. @default "expected" */
  state?: "expected" | "actual";
  /** Cannot be moved. */
  locked?: boolean;
}

export interface CraneRules {
  /** In the order they stand on the quay. They share one rail, so that order never changes. */
  cranes: readonly PlannedCrane[];
  /** The 40 ft bays from the bow to the stern: 2, 6, 10. */
  bays: readonly number[];
  /** Which end of the vessel the first crane is nearest to. @default "bow" */
  firstCraneAt?: "bow" | "stern";
  /** Bays that stay free between two cranes. @default 1 */
  apart?: number;
}

const at = (value: DateValue) => readDate(value).getTime();
export const twoDigits = (bay: number) => String(bay).padStart(2, "0");

/** The spot of a job: its row counts bays from the bow. Odd 20 ft bays share the row beside them. */
export function rowOfBay(bays: readonly number[], bay: number): number {
  const exact = bays.indexOf(bay);
  if (exact >= 0) return exact;
  let best = 0;
  bays.forEach((each, i) => {
    if (Math.abs(each - bay) < Math.abs((bays[best] ?? 0) - bay)) best = i;
  });
  return best;
}
export const spotOfJob = (job: CraneJob, bays: readonly number[]): Spot => ({
  from: at(job.start),
  to: at(job.end),
  row: rowOfBay(bays, job.bay),
});

/**
 * What is wrong with a place for a crane, in short sentences, the worst first. The words are
 * English, unless you give the settings from `useFormat`.
 */
export function craneProblems(
  job: CraneJob,
  spot: Spot,
  others: readonly CraneJob[],
  { cranes, bays, firstCraneAt = "bow", apart = 1 }: CraneRules,
  settings?: FormatSettings,
): string[] {
  const words = wordsFor("cranePlan", cranePlanWords, settings);
  const place = (id: string) => cranes.findIndex((each) => each.id === id);
  const name = (id: string) => cranes[place(id)]?.name ?? id;
  const mine = place(job.crane);
  const busy = new Set<string>();
  const cross = new Set<string>();
  const close = new Set<string>();
  for (const other of others) {
    if (other.id === job.id) continue;
    const there = spotOfJob(other, bays);
    if (there.from >= spot.to || there.to <= spot.from) continue;
    if (other.crane === job.crane) {
      busy.add(words.isOnBay(name(job.crane), twoDigits(other.bay)));
      continue;
    }
    const gap = spot.row - there.row;
    const order = Math.sign(mine - place(other.crane)) * (firstCraneAt === "bow" ? 1 : -1);
    if (gap !== 0 && Math.sign(gap) !== order) cross.add(words.wouldCross(name(other.crane)));
    else if (Math.abs(gap) <= apart) close.add(words.tooClose(name(other.crane)));
  }
  const away = (cranes[mine]?.away ?? [])
    .filter((each) => at(each.start) < spot.to && at(each.end) > spot.from)
    .map((each) => words.isAway(name(job.crane), each.label));
  return [...busy, ...cross, ...away, ...close];
}
