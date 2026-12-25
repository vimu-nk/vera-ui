/** A spot on the Earth: longitude first, as in GeoJSON. New York is [-74.01, 40.71]. */
export type LngLat = readonly [number, number];

/** West, south, east, north. */
export type Bounds = readonly [number, number, number, number];

/** Where people look: the middle as a share of the whole world, and how close. */
export interface Camera {
  x: number;
  y: number;
  /** 0 shows the world on 512 pixels, every whole step is twice as close. */
  zoom: number;
}

export interface Size {
  width: number;
  height: number;
}

export const worldSize = (zoom: number): number => 512 * 2 ** zoom;

/** Web Mercator, from 0 to 1 on both sides. */
export function toWorld([lng, lat]: LngLat): { x: number; y: number } {
  const sin = Math.sin((Math.max(-85.05, Math.min(85.05, lat)) * Math.PI) / 180);
  return { x: (lng + 180) / 360, y: 0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI) };
}

export function toLngLat(x: number, y: number): LngLat {
  const lng = (((x % 1) + 1) % 1) * 360 - 180;
  const lat = (360 / Math.PI) * Math.atan(Math.exp((0.5 - y) * 2 * Math.PI)) - 90;
  return [Math.round(lng * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6];
}

/** The copy of a spot that is closest to the middle, so things near the date line stay together. */
export const nearX = (x: number, middle: number): number => x - Math.round(x - middle);

/** Kilometers between two spots, over the round Earth. */
export function kmBetween(a: LngLat, b: LngLat): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((b[1] - a[1]) * rad) / 2) ** 2 +
    Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((b[0] - a[0]) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Kilometers that one pixel stands for at a latitude. */
export const kmPerPixel = (zoom: number, lat: number): number =>
  (40075 * Math.cos((lat * Math.PI) / 180)) / worldSize(zoom);

export const MAX_ZOOM = { plain: 11, streets: 18 };

/** Keeps the map on the screen: no empty space above the north or below the south. */
export function keepIn(camera: Camera, size: Size, most: number): Camera {
  const least = Math.log2(Math.max(size.height, 200) / 512);
  const zoom = Math.max(least, Math.min(most, camera.zoom));
  const half = size.height / 2 / worldSize(zoom);
  return {
    x: ((camera.x % 1) + 1) % 1,
    y: half >= 0.5 ? 0.5 : Math.max(half, Math.min(1 - half, camera.y)),
    zoom,
  };
}

/** Shows all of some spots, with air around them. */
export function fitTo(
  spots: readonly LngLat[],
  size: Size,
  most: number,
  pad = Math.min(56, size.height / 7, size.width / 7),
): Camera | null {
  if (spots.length === 0 || size.width === 0) return null;
  const first = toWorld(spots[0] as LngLat).x;
  let left = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  for (const spot of spots) {
    const at = toWorld(spot);
    const x = nearX(at.x, first);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, at.y);
    bottom = Math.max(bottom, at.y);
  }
  const room = { x: Math.max(60, size.width - pad * 2), y: Math.max(60, size.height - pad * 2) };
  const zoom = Math.min(
    Math.log2(room.x / 512 / Math.max(right - left, 1e-9)),
    Math.log2(room.y / 512 / Math.max(bottom - top, 1e-9)),
    most - 2,
  );
  return keepIn({ x: (left + right) / 2, y: (top + bottom) / 2, zoom }, size, most);
}

/**
 * A flight from one view to another that rises for a long way and stays low for a short one
 * (van Wijk and Nuij, 2003). Returns the view at a share of the way and how long it takes.
 */
export function flight(
  a: Camera,
  b: Camera,
  size: Size,
): { at: (share: number) => Camera; ms: number } {
  const to = { ...b, x: nearX(b.x, a.x) };
  const w0 = Math.max(size.width, size.height, 1);
  const scale = worldSize(a.zoom);
  const w1 = w0 * 2 ** (a.zoom - to.zoom);
  const u1 = Math.hypot(to.x - a.x, to.y - a.y) * scale;
  const rho = 1.3;
  if (u1 < 1) {
    const s = Math.abs(Math.log(w1 / w0)) / rho;
    return {
      ms: Math.min(900, 180 + s * 350),
      at: (t) => ({
        x: a.x + (to.x - a.x) * t,
        y: a.y + (to.y - a.y) * t,
        zoom: a.zoom + (to.zoom - a.zoom) * t,
      }),
    };
  }
  const r = (w: number, sign: 1 | -1) => {
    const b2 = (w1 * w1 - w0 * w0 + sign * rho ** 4 * u1 * u1) / (2 * w * rho * rho * u1);
    return Math.log(Math.sqrt(b2 * b2 + 1) - b2);
  };
  const r0 = r(w0, 1);
  const r1 = r(w1, -1);
  const s = (r1 - r0) / rho;
  return {
    ms: Math.max(260, Math.min(1600, s * 520)),
    at: (t) => {
      const k = rho * t * s + r0;
      const u = (w0 / (rho * rho)) * (Math.cosh(r0) * Math.tanh(k) - Math.sinh(r0));
      const share = t >= 1 ? 1 : u / u1;
      return {
        x: a.x + (to.x - a.x) * share,
        y: a.y + (to.y - a.y) * share,
        zoom: t >= 1 ? to.zoom : a.zoom + Math.log2(Math.cosh(k) / Math.cosh(r0)),
      };
    },
  };
}

const circles = new WeakMap<object, LngLat[]>();

/** A circle on the ground, as a border. */
export function circleSpots(around?: { at: LngLat; km: number }): readonly LngLat[] {
  if (!around) return [];
  let spots = circles.get(around);
  if (!spots) {
    const [lng, lat] = around.at;
    const up = around.km / 111.32;
    const across = up / Math.cos((lat * Math.PI) / 180);
    spots = Array.from({ length: 64 }, (_, i) => {
      const turn = (i / 64) * 2 * Math.PI;
      return [lng + across * Math.sin(turn), lat + up * Math.cos(turn)] as const;
    });
    circles.set(around, spots);
  }
  return spots;
}

export function inBounds([lng, lat]: LngLat, [west, south, east, north]: Bounds): boolean {
  if (lat < south || lat > north) return false;
  // A view over the date line runs from a high longitude to a low one.
  return west <= east ? lng >= west && lng <= east : lng >= west || lng <= east;
}

/** Degrees from north, from one spot to the next. */
export function heading(a: LngLat, b: LngLat): number {
  const from = toWorld(a);
  const to = toWorld(b);
  return ((Math.atan2(nearX(to.x, from.x) - from.x, from.y - to.y) * 180) / Math.PI + 360) % 360;
}
