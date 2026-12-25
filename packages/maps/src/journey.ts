import { type DateValue, MINUTE, readDate } from "@vera-ui/react/kit";
import { heading, kmBetween, type LngLat } from "./camera";

/** Where something was at one moment. */
export interface JourneyPoint {
  /** Longitude, then latitude. */
  at: LngLat;
  /** When it was there. */
  time: DateValue;
  /** In km/h. Worked out from the distance when it is left out. */
  speed?: number;
}

export interface JourneyStop {
  id: string;
  title: string;
  /** Where it is. */
  at: LngLat;
  /** When it came. */
  arrived: DateValue;
  /** Leave it out for the last stop. */
  left?: DateValue;
  /** When it should have arrived. Shows how late it was. */
  planned?: DateValue;
  /** A second line: what happened there. */
  note?: string;
}

export interface Track {
  spots: readonly LngLat[];
  times: readonly number[];
  speeds: readonly number[];
  /** Kilometers from the start to each point. */
  far: readonly number[];
  from: number;
  to: number;
}

export function makeTrack(points: readonly JourneyPoint[]): Track {
  const spots = points.map((point) => point.at);
  const times = points.map((point) => readDate(point.time).getTime());
  const far = [0];
  for (let i = 1; i < spots.length; i += 1)
    far.push((far[i - 1] as number) + kmBetween(spots[i - 1] as LngLat, spots[i] as LngLat));
  // The speed belongs to the way after a point.
  const speeds = points.map((point, i) => {
    if (point.speed !== undefined) return point.speed;
    const hours = ((times[i + 1] ?? 0) - (times[i] as number)) / 3_600_000;
    return hours > 0 ? ((far[i + 1] as number) - (far[i] as number)) / hours : 0;
  });
  return { spots, times, speeds, far, from: times[0] ?? 0, to: times[times.length - 1] ?? 0 };
}

/** The last point at or before a moment. */
export function indexAt(times: readonly number[], at: number): number {
  let low = 0;
  let high = times.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if ((times[middle] as number) <= at) low = middle;
    else high = middle - 1;
  }
  return low;
}

export interface Moment {
  index: number;
  at: LngLat;
  heading: number;
  speed: number;
  km: number;
}

export function momentAt(track: Track, at: number): Moment {
  const index = indexAt(track.times, at);
  const here = track.spots[index] ?? [0, 0];
  const next = track.spots[index + 1];
  const t0 = track.times[index] ?? 0;
  const t1 = track.times[index + 1] ?? t0;
  const share = next && t1 > t0 ? Math.min(1, Math.max(0, (at - t0) / (t1 - t0))) : 0;
  const spot: LngLat = next
    ? [here[0] + (next[0] - here[0]) * share, here[1] + (next[1] - here[1]) * share]
    : here;
  // Standing still, it keeps pointing where it was going.
  let turn = index;
  while (
    turn > 0 &&
    kmBetween(track.spots[turn] as LngLat, track.spots[turn + 1] ?? (track.spots[turn] as LngLat)) <
      0.01
  )
    turn -= 1;
  const a = track.spots[turn];
  const b = track.spots[turn + 1];
  const km = track.far[index] ?? 0;
  return {
    index,
    at: spot,
    heading: a && b ? heading(a, b) : 0,
    speed: next ? (track.speeds[index] ?? 0) : 0,
    km: km + ((track.far[index + 1] ?? km) - km) * share,
  };
}

/** The mean speed in equal parts of the time, for the bars under the ruler. */
export function speedBars(
  track: Track,
  from: number,
  to: number,
  count: number,
): { from: number; to: number; speed: number }[] {
  const step = (to - from) / count;
  return Array.from({ length: count }, (_, i) => {
    const a = from + i * step;
    const b = a + step;
    const start = Math.max(a, track.from);
    const end = Math.min(b, track.to);
    const km = end > start ? momentAt(track, end).km - momentAt(track, start).km : 0;
    return { from: a, to: b, speed: end > start ? km / ((end - start) / 3_600_000) : 0 };
  });
}

/** Minutes late, or negative for early. */
export const lateBy = (stop: JourneyStop): number =>
  stop.planned === undefined
    ? 0
    : Math.round((readDate(stop.arrived).getTime() - readDate(stop.planned).getTime()) / MINUTE);
