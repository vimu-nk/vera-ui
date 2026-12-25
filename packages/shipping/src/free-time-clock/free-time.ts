import { daysBetween } from "@vera-ui/react/chart-kit";

export interface PriceStep {
  /** How many days it lasts. The last step goes on until the container is back. */
  days?: number;
  /** For each day. */
  rate: number;
}

/** What the contract says. Days are plain days, "2026-12-27", on the calendar of the port. */
export interface FreeTimeTerms {
  /** The first day that counts. Contracts differ, so work it out from yours. */
  start: string;
  /** How many days cost nothing. */
  freeDays: number;
  /** The price steps after the free days, in order. */
  steps: readonly PriceStep[];
  /** Days that don't use up free time: holidays, and days the terminal was shut. */
  skip?: readonly string[];
  /** Saturdays and Sundays don't use up free time either. @default false */
  workingDays?: boolean;
}

export interface FreeTimeDay {
  day: string;
  /** Free, free and not counted, or the price step it falls in. */
  kind: "free" | "skipped" | "charged";
  /** The place of its price step, from nought. */
  step: number;
  rate: number;
  /** The whole cost up to and including this day. */
  cost: number;
}

const DAY = 86_400_000;
/** A plain day some days on. Plain days have no clock, so UTC is safe to count in. */
export const addDays = (day: string, count: number) =>
  new Date(Date.parse(day) + count * DAY).toISOString().slice(0, 10);

/** Every day from the start to `until`: whether it is free, and what it costs. */
export function freeTimeDays(terms: FreeTimeTerms, until: string): FreeTimeDay[] {
  const days: FreeTimeDay[] = [];
  let free = terms.freeDays;
  let charged = 0;
  let cost = 0;
  const count = daysBetween(terms.start, until);
  for (let i = 0; i <= count; i += 1) {
    const day = addDays(terms.start, i);
    if (free > 0) {
      const week = new Date(day).getUTCDay();
      const out =
        terms.skip?.includes(day) || (terms.workingDays && (week === 0 || week === 6)) || false;
      if (!out) free -= 1;
      days.push({ day, kind: out ? "skipped" : "free", step: -1, rate: 0, cost: 0 });
      continue;
    }
    let left = charged;
    let step = 0;
    while (step < terms.steps.length - 1 && left >= (terms.steps[step]?.days ?? Infinity)) {
      left -= terms.steps[step]?.days as number;
      step += 1;
    }
    const rate = terms.steps[step]?.rate ?? 0;
    charged += 1;
    cost += rate;
    days.push({ day, kind: "charged", step, rate, cost });
  }
  return days;
}

/** The last day without a charge. */
export function lastFreeDay(terms: FreeTimeTerms): string {
  // Long enough for the free days and every day that doesn't count between them.
  const far = addDays(terms.start, terms.freeDays * 2 + (terms.skip?.length ?? 0) + 7);
  return (
    freeTimeDays(terms, far)
      .filter((each) => each.kind === "free")
      .at(-1)?.day ?? addDays(terms.start, -1)
  );
}

/** Where a container stands on a day: days left, and what it costs so far. */
export function freeTimeOn(terms: FreeTimeTerms, day: string) {
  const last = lastFreeDay(terms);
  const today = freeTimeDays(terms, day).at(-1);
  return {
    lastFreeDay: last,
    /** Below zero once it is being charged. */
    daysLeft: daysBetween(day, last),
    cost: today?.cost ?? 0,
    rate: today?.rate ?? 0,
  };
}
