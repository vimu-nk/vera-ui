import { nearX, toWorld, worldSize } from "./camera";
import { isMoving } from "./marker";
import type { MapPlace } from "./types";

export interface PlacedMarker<Place extends MapPlace> {
  key: string;
  /** One place, or the ones that stand too close to tell apart. */
  places: readonly Place[];
  /** Pixels from the middle that was handed in. */
  x: number;
  y: number;
}

/**
 * Joins places that would cover each other. It looks at half steps of zoom, so nothing jumps
 * while people move the map, and groups only change when they come closer or step back.
 */
export function groupPlaces<Place extends MapPlace>(
  places: readonly Place[],
  middle: { x: number; y: number },
  zoom: number,
  join: boolean,
  /** Always stands alone. */
  alone?: string | null,
): PlacedMarker<Place>[] {
  const size = worldSize(zoom);
  const step = worldSize(Math.floor(zoom * 2) / 2);
  const spots = places.map((place) => {
    const at = toWorld(place.at);
    return { place, x: nearX(at.x, middle.x), y: at.y };
  });
  const put = (
    key: string,
    list: readonly { place: Place; x: number; y: number }[],
  ): PlacedMarker<Place> => ({
    key,
    places: list.map((each) => each.place),
    x: (list.reduce((sum, each) => sum + each.x, 0) / list.length - middle.x) * size,
    y: (list.reduce((sum, each) => sum + each.y, 0) / list.length - middle.y) * size,
  });
  if (!join) return spots.map((spot) => put(spot.place.id, [spot]));
  const reach = 34;
  const cells = new Map<string, typeof spots>();
  const cellOf = (x: number, y: number) =>
    [Math.floor((x * step) / reach), Math.floor((y * step) / reach)] as const;
  for (const spot of spots) {
    const key = cellOf(spot.x, spot.y).join();
    cells.set(key, [...(cells.get(key) ?? []), spot]);
  }
  const done = new Set<string>();
  const heaps: (typeof spots)[] = [];
  const out: PlacedMarker<Place>[] = [];
  for (const spot of spots) {
    if (done.has(spot.place.id)) continue;
    done.add(spot.place.id);
    if (spot.place.id === alone) {
      out.push(put(spot.place.id, [spot]));
      continue;
    }
    const [cx, cy] = cellOf(spot.x, spot.y);
    const near = [spot];
    for (let a = cx - 1; a <= cx + 1; a += 1)
      for (let b = cy - 1; b <= cy + 1; b += 1)
        for (const other of cells.get(`${a},${b}`) ?? []) {
          if (done.has(other.place.id) || other.place.id === alone) continue;
          if (Math.hypot(other.x - spot.x, other.y - spot.y) * step > reach) continue;
          done.add(other.place.id);
          near.push(other);
        }
    heaps.push(near);
  }
  // Heaps that still lie on each other become one.
  const middleOf = (heap: typeof spots) => ({
    x: heap.reduce((sum, each) => sum + each.x, 0) / heap.length,
    y: heap.reduce((sum, each) => sum + each.y, 0) / heap.length,
  });
  let heapsNow = heaps.map((spots) => ({ spots, ...middleOf(spots) }));
  for (let round = 0; round < 4; round += 1) {
    const next: typeof heapsNow = [];
    for (const heap of heapsNow) {
      const near = next.find(
        (each) => Math.abs(each.x - heap.x) * step < 38 && Math.abs(each.y - heap.y) * step < 32,
      );
      if (near) {
        near.spots = [...near.spots, ...heap.spots];
        Object.assign(near, middleOf(near.spots));
      } else next.push({ ...heap });
    }
    if (next.length === heapsNow.length) break;
    heapsNow = next;
  }
  for (const { spots: near } of heapsNow)
    out.push(put(near.length > 1 ? `group ${near[0]?.place.id}` : (near[0]?.place.id ?? ""), near));
  return out;
}

/** How wide the plate with a name is, roughly. */
export const plateWide = (name: string): number => name.length * 6.6 + 16;

/** How high the middle of the name of a marker is: beside its disc, or beside its flag. */
export const nameLine = ({ y, places }: PlacedMarker<MapPlace>): number =>
  places[0] && isMoving(places[0]) ? y : y - 22;

/** Which names fit beside their markers without covering another marker or name. */
export function namesThatFit<Place extends MapPlace>(
  markers: readonly PlacedMarker<Place>[],
): Set<string> {
  type Box = { l: number; r: number; t: number; b: number };
  const round = (place?: MapPlace) => Boolean(place && isMoving(place));
  const taken: Box[] = markers.map(({ x, y, places }) =>
    places.length > 1 || round(places[0])
      ? { l: x - 17, r: x + 17, t: y - 17, b: y + 17 }
      : { l: x - 15, r: x + 15, t: y - 36, b: y + 2 },
  );
  const shown = new Set<string>();
  if (markers.length > 250) return shown;
  markers.forEach((marker, i) => {
    const place = marker.places[0];
    if (marker.places.length > 1 || !place || place.unnamed) return;
    const top = nameLine(marker) - 10;
    const box = {
      l: marker.x + 16,
      r: marker.x + 18 + plateWide(place.title),
      t: top,
      b: top + 20,
    };
    if (
      taken.some(
        (each, j) =>
          j !== i && each.l < box.r && each.r > box.l && each.t < box.b && each.b > box.t,
      )
    )
      return;
    taken.push(box);
    shown.add(marker.key);
  });
  return shown;
}
