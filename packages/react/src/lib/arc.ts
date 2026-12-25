/** A point on a circle. Angles are in degrees, clockwise from the top. */
export function pointAt(cx: number, cy: number, r: number, angle: number): [number, number] {
  const radians = ((angle - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(radians), cy + r * Math.sin(radians)];
}

const round = (n: number) => Math.round(n * 1000) / 1000;

/** An open arc, for drawing with a thick stroke. */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  const [x1, y1] = pointAt(cx, cy, r, from);
  const [x2, y2] = pointAt(cx, cy, r, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M${round(x1)} ${round(y1)}A${r} ${r} 0 ${large} ${to > from ? 1 : 0} ${round(x2)} ${round(y2)}`;
}
