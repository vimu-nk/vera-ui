import type { PlotPoint } from "./plot";

/** One chip in a stack, in the chart's own numbers. */
export interface ChipPoint extends PlotPoint {
  low: number;
  high: number;
  /** Its place in the stack, from the foot up. */
  index: number;
}

/** What is left over joins the chip below it when it is thinner than this share of a chip. */
const SLIVER = 0.25;

/**
 * Cuts bars into chips that each stand for the same round amount, the last one only as tall as
 * what is left. The gap sits under a chip, so the top of a bar is always exactly at its value.
 */
export function chipsOf(points: readonly PlotPoint[], unit: number, gap: number): ChipPoint[] {
  return points.flatMap((point) => {
    const from = point.low ?? 0;
    const to = point.high ?? point.value ?? 0;
    const way = to < from ? -1 : 1;
    const size = Math.abs(to - from);
    const chips: ChipPoint[] = [];
    // A hair of tolerance, so 0.1 + 0.2 does not make an extra chip.
    for (let index = 0; index * unit < size - unit * 1e-6; index += 1) {
      const foot = index * unit + (index > 0 || from !== 0 ? gap : 0);
      const next = (index + 1) * unit;
      const last = size - next < unit * SLIVER;
      const top = last ? size : next;
      if (top <= foot) break;
      chips.push({
        ...point,
        id: `${point.id} chip ${index}`,
        low: from + way * foot,
        high: from + way * top,
        index,
      });
      if (last) break;
    }
    return chips;
  });
}

/** Where each series starts and ends when they stand on each other, negatives below zero. */
export function stacked(points: readonly PlotPoint[], share: boolean): PlotPoint[] {
  const sums = new Map<string, number>();
  for (const { row, value } of points) sums.set(row.id, (sums.get(row.id) ?? 0) + (value ?? 0));
  const up = new Map<string, number>();
  const down = new Map<string, number>();
  return points.map((point) => {
    const whole = share ? sums.get(point.row.id) || 1 : 1;
    const value = (point.value ?? 0) / whole;
    const side = value < 0 ? down : up;
    const low = side.get(point.row.id) ?? 0;
    side.set(point.row.id, low + value);
    return { ...point, low, high: low + value };
  });
}

/** The next round amount up: 1, 2, 2.5 or 5, and a number of zeros. */
export function niceUnit(rough: number): number {
  if (!(rough > 0)) return 1;
  const zeros = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].find((each) => each * zeros >= rough * 0.999) ?? 10;
  return step * zeros;
}

/** A round amount for one chip, so that the tallest bar has about ten. */
export const chipUnit = (top: number, about = 10): number => niceUnit(top / about);

/**
 * The ends of a scale that stops at `max`, with a round start. Nothing when a value is higher:
 * then the scale fits the data, as it does without a `max`.
 */
export function upTo(
  max: number | undefined,
  values: readonly number[],
  count = 5,
): readonly [number, number] | undefined {
  const known = values.length > 0 ? values : [0];
  if (max === undefined || Math.max(...known) > max) return undefined;
  const low = Math.min(...known);
  const step = niceUnit((max - low || Math.abs(max) || 1) / count);
  const from = Number((Math.floor(low / step + 1e-9) * step).toPrecision(12));
  return [from < max ? from : max - step, max];
}
