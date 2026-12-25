export type BoardSize = "small" | "medium" | "tall" | "large" | "wide";

export interface BoardItem {
  /** The `id` of a card. */
  id: string;
  size: BoardSize;
}

/** Columns and rough rows of each size, on a board of four columns. */
export const SPANS: Record<BoardSize, readonly [number, number]> = {
  small: [1, 1],
  medium: [2, 1],
  tall: [1, 2],
  large: [2, 2],
  wide: [4, 1],
};

export interface Placed extends BoardItem {
  /** The first column, and how many. */
  x: number;
  w: number;
  /** In pixels. */
  top: number;
  height: number;
}

/** A card this close to the next one, or to the end of the board, reaches down to it. */
const NEARLY = 56;

/**
 * Puts each card in the first gap that is big enough. A card is as tall as what is on it, so
 * there is no empty space inside cards, and edges that nearly line up do. They come back in
 * reading order: the page, the keyboard and the eye then agree.
 */
export function pack(
  items: readonly BoardItem[],
  columns: number,
  gap: number,
  heightOf: (item: BoardItem) => number,
): { placed: Placed[]; height: number } {
  const placed: Placed[] = [];
  const crosses = (each: Placed, x: number, w: number) => each.x < x + w && x < each.x + each.w;
  for (const item of items) {
    const w = Math.min(SPANS[item.size][0], columns);
    const height = heightOf(item);
    const tops = [0, ...placed.map((each) => each.top + each.height + gap)].sort((a, b) => a - b);
    const free = (x: number, top: number) =>
      placed.every(
        (each) =>
          !crosses(each, x, w) ||
          each.top >= top + height + gap ||
          each.top + each.height + gap <= top,
      );
    search: for (const top of tops)
      for (let x = 0; x + w <= columns; x += 1)
        if (free(x, top)) {
          placed.push({ ...item, x, w, top, height });
          break search;
        }
  }
  const height = Math.max(0, ...placed.map((each) => each.top + each.height));
  const even = placed.map((card) => {
    const end = card.top + card.height;
    const below = placed.filter((each) => each.top >= end && crosses(each, card.x, card.w));
    const room = Math.min(height, ...below.map((each) => each.top - gap)) - end;
    return room > 0 && room <= NEARLY ? { ...card, height: card.height + room } : card;
  });
  return { placed: even.sort((a, b) => a.top - b.top || a.x - b.x), height };
}

/** The allowed size closest to so many columns and rows. */
export function nearestSize(sizes: readonly BoardSize[], w: number, h: number): BoardSize {
  let best = sizes[0] ?? "small";
  let far = Number.POSITIVE_INFINITY;
  for (const size of sizes) {
    const [sw, sh] = SPANS[size];
    const d = Math.abs(sw - w) + Math.abs(sh - h);
    if (d < far) {
      far = d;
      best = size;
    }
  }
  return best;
}
