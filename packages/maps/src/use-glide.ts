import { prefersReducedMotion } from "@vera-ui/react/kit";
import { type RefObject, useLayoutEffect, useRef } from "react";
import { type LngLat, nearX, toWorld } from "./camera";

/** New positions that come faster than this are a drawing of their own, such as a playback. */
const FASTEST = 250;
/** After a longer silence nobody knows the way in between, so the marker jumps. */
const SLOWEST = 90_000;

interface Way {
  from: { x: number; y: number };
  to: { x: number; y: number };
  /** When the last position came. */
  since: number;
  /** How long it takes. 0 is a jump. */
  ms: number;
}

/** The ways of everything that moves on one map, by id, so a marker and its card go together. */
export type Ways = Map<string, Way>;

function whereNow({ from, to, since, ms }: Way, now: number): { x: number; y: number } {
  const share = ms > 0 ? Math.min(1, (now - since) / ms) : 1;
  const x = nearX(from.x, to.x);
  return { x: x + (to.x - x) * share, y: from.y + (to.y - from.y) * share };
}

/**
 * Glides from the last position to a new one, straight and evenly, for as long as the two were
 * apart. So a vehicle arrives just when its next position comes. The element stands at the new
 * position already, and only its drawing comes after.
 */
export function useGlide(
  box: RefObject<HTMLElement | null>,
  ways: Ways,
  id: string,
  [lng, lat]: LngLat,
  /** The world in pixels, at the zoom of now. */
  world: number,
  still = false,
): void {
  const run = useRef<Animation | undefined>(undefined);
  useLayoutEffect(() => {
    const now = performance.now();
    const to = toWorld([lng, lat]);
    let way = ways.get(id);
    if (!way || way.to.x !== to.x || way.to.y !== to.y) {
      const gap = way ? now - way.since : 0;
      const glides = gap > FASTEST && gap < SLOWEST && !prefersReducedMotion(box.current);
      way = { from: way ? whereNow(way, now) : to, to, since: now, ms: glides ? gap : 0 };
      ways.set(id, way);
    }
    run.current?.cancel();
    const rest = way.ms - (now - way.since);
    if (rest <= 0 || still) return;
    const at = whereNow(way, now);
    const x = (at.x - to.x) * world;
    const y = (at.y - to.y) * world;
    run.current = box.current?.animate(
      [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
      { duration: rest },
    );
  }, [box, ways, id, lng, lat, world, still]);
}
