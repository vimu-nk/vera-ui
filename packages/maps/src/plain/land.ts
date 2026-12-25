import { type LngLat, nearX, toWorld } from "../camera";

/** Coast lines as text: whole numbers in base 36, each point as the step from the one before. */
export interface LandData {
  /** Parts of a degree. */
  scale: number;
  land: readonly string[];
  borders: readonly string[];
}

/** One island or continent, ready to draw. */
export interface Shape {
  path: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** The world is drawn on a square of this size and then moved and scaled as a whole. */
export const PLANE = 16384;

function* read(text: string, scale: number): Generator<LngLat> {
  let lng = 0;
  let lat = 0;
  const steps = text.match(/[+-][0-9a-z]+/g) ?? [];
  for (let i = 0; i + 1 < steps.length; i += 2) {
    lng += Number.parseInt(steps[i] as string, 36);
    lat += Number.parseInt(steps[i + 1] as string, 36);
    yield [lng / scale, lat / scale];
  }
}

function draw(rings: readonly Iterable<LngLat>[], closed: boolean): Shape {
  const shape: Shape = { path: "", left: PLANE * 2, right: -PLANE, top: PLANE, bottom: 0 };
  let middle = 0.5;
  for (const ring of rings) {
    const spots: { x: number; y: number }[] = [];
    let left = 2;
    let right = -2;
    for (const spot of ring) {
      const { x, y } = toWorld(spot);
      const before = spots.at(-1);
      // Land on the date line stays in one piece. The South Pole does go all the way round.
      const at = { x: before && spot[1] > -60 ? nearX(x, before.x) : x, y };
      spots.push(at);
      left = Math.min(left, at.x);
      right = Math.max(right, at.x);
    }
    // Every piece lies on the copy of the world that most of it belongs to, lakes with their land.
    const by = nearX((left + right) / 2, middle) - (left + right) / 2;
    if (shape.path === "") middle = (left + right) / 2 + by;
    spots.forEach((spot, i) => {
      const x = Math.round((spot.x + by) * PLANE * 100) / 100;
      const y = Math.round(spot.y * PLANE * 100) / 100;
      shape.path += `${i === 0 ? "M" : "L"}${x},${y}`;
      shape.top = Math.min(shape.top, y);
      shape.bottom = Math.max(shape.bottom, y);
    });
    shape.left = Math.min(shape.left, (left + by) * PLANE);
    shape.right = Math.max(shape.right, (right + by) * PLANE);
    if (closed) shape.path += "Z";
  }
  return shape;
}

export interface Land {
  land: readonly Shape[];
  borders: readonly Shape[];
}

export const readLand = (data: LandData): Land => ({
  land: data.land.map((polygon) =>
    draw(
      polygon.split(" ").map((ring) => read(ring, data.scale)),
      true,
    ),
  ),
  borders: data.borders.map((line) => draw([read(line, data.scale)], false)),
});

/** Shapes of your own, such as one country in more detail: a list of rings of points. */
export const readShapes = (
  polygons: readonly (readonly (readonly LngLat[])[])[],
): readonly Shape[] => polygons.map((rings) => draw(rings, true));
