import type { ReactNode } from "react";
import type { IconComponent } from "../icon/icon";
import type { DateValue } from "../lib/time";

export interface ProcessStep {
  id: string;
  /** What happens, in Title Case: "Check Budget". A decision asks: "Over Budget?". */
  title: string;
  /** A decision has pointed sides, the start and the end are round. @default "step" */
  kind?: "start" | "step" | "decision" | "end";
  /** Who does it: steps with the same lane share a row with its name. */
  lane?: string;
  icon?: IconComponent;
  /** More about the step, for its details. */
  note?: ReactNode;
}

export interface ProcessLink {
  /** The `id` of the step it starts at. */
  from: string;
  /** The `id` of the step it leads to. */
  to: string;
  /** The answer of a decision that leads here: "Yes". */
  label?: string;
}

/** One step this case went through. */
export interface ProcessVisit {
  step: string;
  /** Who did it. */
  by?: string;
  /** When it was done. */
  at?: DateValue;
  /** What they wrote. */
  comment?: string;
}

export const NODE = { width: 164, height: 64 };
export const ROW_GAP = 28;
export const LANE_PAD = 18;
const TURN = 6;

export interface PlacedStep {
  step: ProcessStep;
  x: number;
  y: number;
  column: number;
  row: number;
}

export interface PlacedLink {
  link: ProcessLink;
  path: string;
  /** Where it ends, and which way the arrow points. */
  tip: { x: number; y: number; way: "right" | "up" | "down" };
  label?: { x: number; y: number };
}

export interface ProcessLayout {
  steps: readonly PlacedStep[];
  links: readonly PlacedLink[];
  lanes: readonly { name: string; y: number; height: number }[];
  width: number;
  height: number;
}

/** Links that lead back to an earlier step, such as "Send Back". */
function findReturns(
  steps: readonly ProcessStep[],
  links: readonly ProcessLink[],
): Set<ProcessLink> {
  const out = new Map<string, ProcessLink[]>();
  for (const link of links) out.set(link.from, [...(out.get(link.from) ?? []), link]);
  const returns = new Set<ProcessLink>();
  const state = new Map<string, "open" | "done">();
  const visit = (id: string) => {
    state.set(id, "open");
    for (const link of out.get(id) ?? []) {
      if (state.get(link.to) === "open") returns.add(link);
      else if (!state.has(link.to)) visit(link.to);
    }
    state.set(id, "done");
  };
  const targets = new Set(links.map((link) => link.to));
  for (const step of steps) if (!targets.has(step.id) && !state.has(step.id)) visit(step.id);
  for (const step of steps) if (!state.has(step.id)) visit(step.id);
  return returns;
}

/**
 * Puts each step in the first column where everything before it is done. The first way out of a
 * step goes straight on, the others go to a free row, and lines run where no step stands.
 */
export function layOutProcess(
  steps: readonly ProcessStep[],
  links: readonly ProcessLink[],
  /** Room under each lane, for lines that run below its last row. */
  under: readonly number[] = [],
): ProcessLayout {
  const known = new Set(steps.map((step) => step.id));
  const real = links.filter((link) => known.has(link.from) && known.has(link.to));
  const returns = findReturns(steps, real);
  const forward = real.filter((link) => !returns.has(link));
  const column = new Map(steps.map((step) => [step.id, 0]));
  for (let round = 0; round < steps.length; round += 1) {
    let still = true;
    for (const { from, to } of forward) {
      const least = (column.get(from) as number) + 1;
      if ((column.get(to) as number) < least) {
        column.set(to, least);
        still = false;
      }
    }
    if (still) break;
  }
  const columns = Math.max(0, ...column.values()) + 1;
  // Only columns with answers beside their lines need the wide space.
  const gaps = Array.from({ length: columns }, (_, c) =>
    real.some((link) => link.label && (column.get(link.from) as number) === c && !returns.has(link))
      ? 72
      : 40,
  );
  const lefts = [16];
  for (const gap of gaps) lefts.push((lefts.at(-1) as number) + NODE.width + gap);
  const laneNames = [...new Set(steps.map((step) => step.lane ?? ""))];
  const lanes = laneNames.map(() => new Set<string>());
  const rows = new Map<string, number>();
  const laneOf = (id: string) =>
    laneNames.indexOf(steps.find((step) => step.id === id)?.lane ?? "");
  // From left to right, so everything before a step has its row already.
  const order = [...steps].sort(
    (a, b) => (column.get(a.id) as number) - (column.get(b.id) as number),
  );
  for (const step of order) {
    const lane = laneOf(step.id);
    const taken = lanes[lane] as Set<string>;
    const at = column.get(step.id) as number;
    const before = forward
      .filter((link) => link.to === step.id && laneOf(link.from) === lane)
      .map((link) => rows.get(link.from) ?? 0);
    let row = before.length > 0 ? Math.min(...before) : 0;
    // Lines of a step that goes further pass through the cells beside it.
    while (taken.has(`${at} ${row}`)) row += 1;
    taken.add(`${at} ${row}`);
    rows.set(step.id, row);
    for (const link of forward)
      if (link.from === step.id) {
        const to = column.get(link.to) as number;
        const only = forward.filter((each) => each.from === step.id).length === 1;
        if (only && laneOf(link.to) === lane)
          for (let c = at + 1; c < to; c += 1) taken.add(`${c} ${row}`);
      }
  }
  // Returns run under their lowest step and need a little room there.
  const named = laneNames.length > 1 || laneNames[0] !== "";
  let y = 0;
  const lanePlaces = laneNames.map((name, i) => {
    const count = Math.max(
      1,
      ...steps
        .filter((step) => laneOf(step.id) === i)
        .map((step) => (rows.get(step.id) as number) + 1),
    );
    const height =
      count * (NODE.height + ROW_GAP) - ROW_GAP + (named ? LANE_PAD * 2 : 8) + (under[i] ?? 0);
    const place = { name, y, height };
    y += height;
    return place;
  });
  const placed = steps.map((step): PlacedStep => {
    const c = column.get(step.id) as number;
    const r = rows.get(step.id) as number;
    return {
      step,
      column: c,
      row: r,
      x: lefts[c] as number,
      y:
        (lanePlaces[laneOf(step.id)]?.y ?? 0) +
        (named ? LANE_PAD : 4) +
        r * (NODE.height + ROW_GAP),
    };
  });
  const at = new Map(placed.map((each) => [each.step.id, each]));
  const { width: W, height: H } = NODE;
  const gapOf = (step: PlacedStep) => gaps[step.column] as number;
  /** The lowest line that runs below a row, for each lane. */
  const lows = laneNames.map(() => 0);
  const runsAt = (id: string, y: number) => {
    const lane = laneOf(id);
    lows[lane] = Math.max(lows[lane] ?? 0, y);
  };
  const free = (y1: number, from: number, to: number) =>
    !placed.some(
      (each) => each.column > from && each.column < to && y1 > each.y - 4 && y1 < each.y + H + 4,
    );

  // Lines that leave a step the same way share their first bend.
  const drawn = real.map((link): PlacedLink => {
    const a = at.get(link.from) as PlacedStep;
    const b = at.get(link.to) as PlacedStep;
    const labeled = Boolean(link.label);
    const gap = gapOf(a);
    if (returns.has(link)) {
      const x1 = a.x + W / 2;
      const x2 = b.x + W / 2 - 24;
      const low =
        Math.max(
          ...placed
            .filter(
              (each) =>
                each.column >= b.column &&
                each.column <= a.column &&
                Math.abs(each.y - Math.max(a.y, b.y)) < 1,
            )
            .map((each) => each.y),
          a.y,
          b.y,
        ) +
        H +
        14;
      runsAt((a.y > b.y ? a : b).step.id, low);
      return {
        link,
        path: `M${x1},${a.y + H}V${low - TURN}q0,${TURN} ${-TURN},${TURN}H${x2 + TURN}q${-TURN},0 ${-TURN},${-TURN}V${b.y + H + 3}`,
        tip: { x: x2, y: b.y + H, way: "up" },
        label: labeled ? { x: (x1 + x2) / 2, y: low } : undefined,
      };
    }
    const x1 = a.x + W;
    const x2 = b.x;
    const y1 = a.y + H / 2;
    const y2 = b.y + H / 2;
    const label = labeled ? { x: x1 + gap / 2 - 4, y: y1 } : undefined;
    const tip = { x: x2, y: y2, way: "right" as const };
    if (y1 === y2 && free(y1, a.column, b.column))
      return { link, path: `M${x1},${y1}H${x2 - 3}`, tip, label };
    const way = Math.sign(y2 - y1) || 1;
    const corner = (x: number) =>
      `H${x - TURN}q${TURN},0 ${TURN},${way * TURN}V${y2 - way * TURN}q0,${way * TURN} ${TURN},${way * TURN}`;
    if (y1 !== y2 && free(y2, a.column, b.column)) {
      // Down first: the label sits on the part along its own row.
      const bend = x1 + 16;
      return {
        link,
        path: `M${x1},${y1}${corner(bend)}H${x2 - 3}`,
        tip,
        label: labeled ? { x: x1 + (gap + 16) / 2, y: y2 } : undefined,
      };
    }
    if (y1 !== y2 && free(y1, a.column, b.column))
      return { link, path: `M${x1},${y1}${corner(x2 - 18)}H${x2 - 3}`, tip, label };
    // Both rows are in use: it runs between them.
    const lane = Math.min(y1, y2) + H / 2 + ROW_GAP / 2;
    runsAt((y1 < y2 ? a : b).step.id, lane);
    const down = lane > y1 ? 1 : -1;
    const up = y2 > lane ? 1 : -1;
    const start = x1 + 16;
    const end = x2 - 18;
    return {
      link,
      path: `M${x1},${y1}H${start - TURN}q${TURN},0 ${TURN},${down * TURN}V${lane - down * TURN}q0,${down * TURN} ${TURN},${down * TURN}H${end - TURN}q${TURN},0 ${TURN},${up * TURN}V${y2 - up * TURN}q0,${up * TURN} ${TURN},${up * TURN}H${x2 - 3}`,
      tip,
      label: labeled ? { x: x1 + gap / 2 + 24, y: lane } : undefined,
    };
  });
  // Lines below the last row of a lane need room there, so it is laid out once more with it.
  const missing = lanePlaces.map((lane, i) =>
    lows[i] ? Math.max(0, (lows[i] as number) + 14 - (lane.y + lane.height)) : 0,
  );
  if (under.length === 0 && missing.some((each) => each > 0))
    return layOutProcess(steps, links, missing);
  return {
    steps: placed,
    links: drawn,
    lanes: named ? lanePlaces : [],
    width: (lefts[columns - 1] as number) + W + 16,
    height: y,
  };
}

export type StepState = "done" | "current" | "ahead" | "skipped" | "stopped";

/** What happened to each step of this case, and what still can. */
export function statesOf(
  steps: readonly ProcessStep[],
  links: readonly ProcessLink[],
  trail: readonly ProcessVisit[],
  current: readonly string[],
  stopped: string | undefined,
): Map<string, StepState> {
  const visited = new Set(trail.map((visit) => visit.step));
  const reachable = new Set<string>();
  const queue = [...current];
  while (queue.length > 0) {
    const id = queue.pop() as string;
    for (const link of links)
      if (link.from === id && !reachable.has(link.to)) {
        reachable.add(link.to);
        queue.push(link.to);
      }
  }
  // Without a case, everything is simply ahead.
  const blank = trail.length === 0 && current.length === 0;
  return new Map(
    steps.map(({ id }) => [
      id,
      id === stopped
        ? "stopped"
        : current.includes(id)
          ? "current"
          : visited.has(id)
            ? "done"
            : blank || reachable.has(id)
              ? "ahead"
              : "skipped",
    ]),
  );
}
