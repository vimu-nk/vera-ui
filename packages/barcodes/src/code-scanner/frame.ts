import { prefersReducedMotion } from "@vera-ui/react/kit";
import type { Point } from "../lib/reader";

type Quad = readonly Point[];

const STIFFNESS = 320;
const DAMPING = 24;

const away = (from: Point, to: Point): number => Math.hypot(to.x - from.x, to.y - from.y);
const along = (from: Point, to: Point, by: number): Point => {
  const length = away(from, to) || 1;
  return {
    x: from.x + ((to.x - from.x) * by) / length,
    y: from.y + ((to.y - from.y) * by) / length,
  };
};
const at = ({ x, y }: Point): string => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Four rounded corners, whatever way the code is turned. */
function corners(quad: Quad): string {
  return quad
    .map((corner, i) => {
      const before = quad[(i + 3) % 4] as Point;
      const after = quad[(i + 1) % 4] as Point;
      const leg = Math.min(30, away(corner, before) * 0.36, away(corner, after) * 0.36);
      const bend = Math.min(12, leg * 0.6);
      return `M${at(along(corner, before, leg))}L${at(along(corner, before, bend))}Q${at(corner)} ${at(along(corner, after, bend))}L${at(along(corner, after, leg))}`;
    })
    .join("");
}

function outline(quad: Quad): string {
  return `${quad
    .map((corner, i) => {
      const before = quad[(i + 3) % 4] as Point;
      const after = quad[(i + 1) % 4] as Point;
      const bend = Math.min(12, away(corner, before) * 0.2, away(corner, after) * 0.2);
      return `${i === 0 ? "M" : "L"}${at(along(corner, before, bend))}Q${at(corner)} ${at(along(corner, after, bend))}`;
    })
    .join("")}Z`;
}

/** Room around the code. Bars are found along one line, so they get some height as well. */
export function around(code: Quad): Point[] {
  const [a, b, c, d] = code as [Point, Point, Point, Point];
  const middle = { x: (a.x + b.x + c.x + d.x) / 4, y: (a.y + b.y + c.y + d.y) / 4 };
  const wide = (away(a, b) + away(d, c)) / 2;
  const tall = (away(a, d) + away(b, c)) / 2;
  const turn = Math.atan2(b.y - a.y + (c.y - d.y), b.x - a.x + (c.x - d.x));
  const right = { x: Math.cos(turn), y: Math.sin(turn) };
  // The code may be seen from behind, so "down" follows the code and not the picture.
  const flip = (d.x - a.x) * -right.y + (d.y - a.y) * right.x < 0 ? -1 : 1;
  const down = { x: -right.y * flip, y: right.x * flip };
  const room = 12;
  const extra = Math.max(room, (Math.min(wide * 0.36, 64) - tall) / 2 + room);
  const push = (corner: Point, side: number, over: number): Point => {
    // Bars that were found on one line have no corners of their own to start from.
    const base =
      tall < 12
        ? { x: middle.x + (side * right.x * wide) / 2, y: middle.y + (side * right.y * wide) / 2 }
        : corner;
    return {
      x: base.x + right.x * side * room + down.x * over * extra,
      y: base.y + right.y * side * room + down.y * over * extra,
    };
  };
  return [push(a, -1, -1), push(b, 1, -1), push(c, 1, 1), push(d, -1, 1)];
}

/**
 * The frame on the camera picture. It rests in the middle, springs onto a code that is found and
 * takes the shade around it along. It draws straight to the page, so nothing else redraws.
 */
export class Frame {
  private size = { width: 0, height: 0 };
  private now: Point[] = [];
  private speed: Point[] = [];
  private goal: Point[] = [];
  private onCode = false;
  private turn = 0;
  private last = 0;

  constructor(
    private readonly shade: SVGPathElement,
    private readonly lines: SVGPathElement,
  ) {}

  resize(width: number, height: number): void {
    this.size = { width, height };
    if (!this.onCode) this.goal = this.middle();
    if (this.now.length === 0) this.jump();
    else this.go();
  }

  aim(code: Quad): void {
    this.onCode = true;
    this.goal = around(code);
    // Start at the corner that is nearest, so the frame never spins.
    const first = this.now[0];
    if (first) {
      const near = this.goal.reduce((best, each, i) => {
        const now = this.goal[best] as Point;
        return away(each, first) < away(now, first) ? i : best;
      }, 0);
      this.goal = this.goal.map((_, i) => this.goal[(i + near) % 4] as Point);
    }
    this.go();
  }

  rest(): void {
    if (!this.onCode) return;
    this.onCode = false;
    this.goal = this.middle();
    this.go();
  }

  stop(): void {
    cancelAnimationFrame(this.turn);
    this.turn = 0;
  }

  private middle(): Point[] {
    const { width, height } = this.size;
    const wide = Math.min(width * 0.72, height * 1.1);
    const tall = Math.min(height * 0.56, wide * 0.72);
    const left = (width - wide) / 2;
    const top = (height - tall) / 2;
    return [
      { x: left, y: top },
      { x: left + wide, y: top },
      { x: left + wide, y: top + tall },
      { x: left, y: top + tall },
    ];
  }

  private jump(): void {
    this.now = this.goal.map((each) => ({ ...each }));
    this.speed = this.goal.map(() => ({ x: 0, y: 0 }));
    this.draw();
  }

  private go(): void {
    if (prefersReducedMotion(this.lines)) {
      this.stop();
      this.jump();
      return;
    }
    if (this.turn) return;
    this.last = performance.now();
    this.turn = requestAnimationFrame(this.step);
  }

  private readonly step = (time: number): void => {
    // Small steps keep the spring calm when a frame comes late.
    let left = Math.min(0.05, Math.max(0, (time - this.last) / 1000));
    this.last = time;
    let moving = false;
    while (left > 0) {
      const dt = Math.min(left, 1 / 120);
      left -= dt;
      for (const [i, now] of this.now.entries()) {
        const goal = this.goal[i] as Point;
        const speed = this.speed[i] as Point;
        for (const axis of ["x", "y"] as const) {
          speed[axis] += ((goal[axis] - now[axis]) * STIFFNESS - speed[axis] * DAMPING) * dt;
          now[axis] += speed[axis] * dt;
          if (Math.abs(speed[axis]) > 2 || Math.abs(goal[axis] - now[axis]) > 0.3) moving = true;
        }
      }
    }
    if (!moving) {
      const settled = this.now.every((now, i) => away(now, this.goal[i] as Point) < 0.5);
      if (settled) {
        this.turn = 0;
        this.jump();
        return;
      }
    }
    this.draw();
    this.turn = requestAnimationFrame(this.step);
  };

  private draw(): void {
    const { width, height } = this.size;
    this.shade.setAttribute("d", `M0 0H${width}V${height}H0Z${outline(this.now)}`);
    this.lines.setAttribute("d", corners(this.now));
  }
}
