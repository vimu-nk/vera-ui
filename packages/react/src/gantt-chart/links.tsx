import type { ReactElement } from "react";
import { cn } from "../lib/cn";

export interface DrawnLink {
  key: string;
  /** The right end of the task that comes first, and the middle of its row. */
  x1: number;
  y1: number;
  /** The left end of the task that waits, and the middle of its row. */
  x2: number;
  y2: number;
  /** Half the height of the bar that waits. */
  half: number;
  point: boolean;
  look: "quiet" | "strong" | "broken";
}

const BEND = 4;

/** A line that runs right, turns down and lands on top of the task that waits. */
function pathOf({ x1, y1, x2, y2, half, point }: DrawnLink): { line: string; tip: string } {
  const way = y2 > y1 ? 1 : -1;
  const land = y2 - way * (half + 2);
  const drop = point ? x2 : x2 + 7;
  if (drop >= x1 + 2) {
    const bend = Math.min(BEND, Math.max(0, drop - x1));
    return {
      line: `M${x1},${y1}H${drop - bend}q${bend},0 ${bend},${way * bend}V${land - way * 3}`,
      tip: `M${drop - 3.5},${land - way * 4.5}l3.5,${way * 4.5}l3.5,${-way * 4.5}z`,
    };
  }
  // It should have waited, but starts earlier: the line has to turn back.
  const out = x1 + 7;
  const middle = y1 + way * Math.max(12, Math.abs(y2 - y1) / 2);
  return {
    line: `M${x1},${y1}H${out - BEND}q${BEND},0 ${BEND},${way * BEND}V${middle - way * BEND}q0,${way * BEND} ${-BEND},${way * BEND}H${drop + BEND}q${-BEND},0 ${-BEND},${way * BEND}V${land - way * 3}`,
    tip: `M${drop - 3.5},${land - way * 4.5}l3.5,${way * 4.5}l3.5,${-way * 4.5}z`,
  };
}

const LOOKS = {
  quiet: { line: "stroke-gantt-link opacity-50", tip: "fill-gantt-link opacity-50", width: 1 },
  strong: { line: "stroke-gantt-link-strong", tip: "fill-gantt-link-strong", width: 1.75 },
  broken: { line: "stroke-gantt-link-broken", tip: "fill-gantt-link-broken", width: 1.5 },
};

/** The lines from what must finish first to what waits for it. */
export function GanttLinks({
  links,
  width,
  height,
}: {
  links: readonly DrawnLink[];
  width: number;
  height: number;
}): ReactElement {
  const order = { quiet: 0, broken: 1, strong: 2 };
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      className="pointer-events-none absolute top-0 left-0"
    >
      {[...links]
        .sort((a, b) => order[a.look] - order[b.look])
        .map((link) => {
          const { line, tip } = pathOf(link);
          const look = LOOKS[link.look];
          return (
            <g key={link.key}>
              <path
                d={line}
                fill="none"
                strokeWidth={look.width}
                className={cn("transition-[stroke,opacity] duration-fast-02", look.line)}
              />
              <path
                d={tip}
                className={cn("transition-[fill,opacity] duration-fast-02", look.tip)}
              />
            </g>
          );
        })}
    </svg>
  );
}
