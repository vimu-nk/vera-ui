/** One place that the pen went through: x, y, milliseconds since the first, and how hard. */
export type InkPoint = readonly [x: number, y: number, ms: number, pressure?: number];
export type Stroke = readonly InkPoint[];

type Spot = { x: number; y: number; wide: number };

const THICK = 3.6;
const THIN = 1.3;

/** The middle line of a stroke with its width: quick lines are thin, slow ones are thick. */
function spots(stroke: Stroke, size: number): Spot[] {
  const all: Spot[] = [];
  let wide = ((THICK + THIN) / 2) * size;
  let [x, y] = stroke[0] ?? [0, 0];
  let before = stroke[0];
  for (const point of stroke) {
    // Fingers shake, so each point is pulled a little toward the one before.
    x += (point[0] - x) * 0.62;
    y += (point[1] - y) * 0.62;
    if (before && point !== before) {
      const far = Math.hypot(point[0] - before[0], point[1] - before[1]) / size;
      const speed = far / Math.max(1, point[2] - before[2]);
      const press = point[3];
      const goal = press
        ? THIN + (THICK * 1.25 - THIN) * press
        : THICK - (THICK - THIN) * Math.min(1, speed / 1.6);
      wide += (goal * size - wide) * 0.28;
    }
    const last = all.at(-1);
    if (!last || Math.hypot(x - last.x, y - last.y) > 0.8 * size) all.push({ x, y, wide });
    before = point;
  }
  // The pen lifted where the finger was, not a step behind it.
  const end = stroke.at(-1);
  if (end && all.length > 1) all.push({ x: end[0], y: end[1], wide: wide * 0.7 });
  return all;
}

const n = (value: number): string => String(Math.round(value * 10) / 10);

const dot = ({ x, y }: Spot, radius: number): string =>
  `M${n(x - radius)} ${n(y)}a${n(radius)} ${n(radius)} 0 1 1 ${n(radius * 2)} 0a${n(radius)} ${n(radius)} 0 1 1 ${n(-radius * 2)} 0z`;

/** One stroke as a filled shape, with round ends. */
export function strokePath(stroke: Stroke, size = 1): string {
  const line = spots(stroke, size);
  const [first] = line;
  if (!first) return "";
  if (line.length < 3) return line.map((spot) => dot(spot, THICK * 0.62 * size)).join("");
  const left: string[] = [];
  const right: string[] = [];
  let joints = "";
  let turn = 0;
  for (const [i, spot] of line.entries()) {
    const from = line[Math.max(0, i - 1)] as Spot;
    const to = line[Math.min(line.length - 1, i + 1)] as Spot;
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const bend = Math.abs(((angle - turn + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    // A sharp corner gets a round joint, as ink does.
    if (i > 0 && bend > 0.7) joints += dot(spot, spot.wide / 2);
    turn = angle;
    const [dx, dy] = [(-Math.sin(angle) * spot.wide) / 2, (Math.cos(angle) * spot.wide) / 2];
    left.push(`${n(spot.x + dx)} ${n(spot.y + dy)}`);
    right.push(`${n(spot.x - dx)} ${n(spot.y - dy)}`);
  }
  const last = line.at(-1) as Spot;
  return `M${curve(left)}L${curve(right.reverse())}z${dot(first, first.wide / 2)}${dot(last, last.wide / 2)}${joints}`;
}

/** A smooth line through points, bending at each one and joined halfway between. */
function curve(points: readonly string[]): string {
  const at = (i: number) => (points[i] as string).split(" ").map(Number) as [number, number];
  let path = points[0] as string;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = at(i);
    const [nx, ny] = at(i + 1);
    path += `Q${n(x)} ${n(y)} ${n((x + nx) / 2)} ${n((y + ny) / 2)}`;
  }
  return `${path}L${points.at(-1)}`;
}

/** All strokes up to a moment, for a signature that writes itself again. */
export const inkPath = (strokes: readonly Stroke[], until = Number.POSITIVE_INFINITY): string =>
  strokes
    .map((stroke) =>
      strokePath(until === Number.POSITIVE_INFINITY ? stroke : stroke.filter((p) => p[2] <= until)),
    )
    .join("");

export const inkLength = (strokes: readonly Stroke[]): number =>
  strokes.reduce(
    (sum, stroke) =>
      sum +
      stroke.reduce((far, [x, y], i) => {
        const before = stroke[i - 1];
        return before ? far + Math.hypot(x - before[0], y - before[1]) : far;
      }, 0),
    0,
  );

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The ink itself, without the empty paper around it. */
export function inkBounds(strokes: readonly Stroke[], room = 6): Bounds {
  let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const stroke of strokes)
    for (const [x, y] of stroke) {
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  if (left > right) return { x: 0, y: 0, width: 1, height: 1 };
  return {
    x: left - room,
    y: top - room,
    width: right - left + room * 2,
    height: bottom - top + room * 2,
  };
}
