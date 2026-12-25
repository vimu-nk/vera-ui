import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from "react";

interface Sizes {
  room: number;
  items: number[];
  more: number;
  gap: number;
}

/**
 * Works out which items of a row fit. Render a hidden copy of the row in `ruler`, with
 * `data-ruler-item` on each item and `data-ruler-more` on the More button; the room is the
 * width of `frame`. The item at `keep` (the current one) always stays in view.
 */
export function useOverflow(
  count: number,
  keep: number,
  signature: string,
): {
  frame: RefObject<HTMLDivElement | null>;
  ruler: RefObject<HTMLDivElement | null>;
  visible: number[];
  folded: number[];
} {
  const frame = useRef<HTMLDivElement>(null);
  const ruler = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState<Sizes | null>(null);

  const measure = useCallback(() => {
    const box = frame.current;
    const row = ruler.current;
    if (!box || !row) return;
    const items = [...row.querySelectorAll<HTMLElement>("[data-ruler-item]")].map(
      (item) => item.getBoundingClientRect().width,
    );
    const next: Sizes = {
      room: box.clientWidth,
      items,
      more: row.querySelector<HTMLElement>("[data-ruler-more]")?.offsetWidth ?? 32,
      gap: Number.parseFloat(getComputedStyle(row).columnGap) || 0,
    };
    setSizes((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the signature stands for the items.
  useLayoutEffect(measure, [measure, signature]);
  useLayoutEffect(() => {
    const box = frame.current;
    const row = ruler.current;
    if (!box || !row || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    // Fonts that arrive late change the widths too.
    observer.observe(row);
    return () => observer.disconnect();
  }, [measure]);

  return { frame, ruler, ...fit(sizes, count, keep) };
}

/** Exported for tests: which of `count` items fit, always including `keep`. */
export function fit(
  sizes: Sizes | null,
  count: number,
  keep: number,
): { visible: number[]; folded: number[] } {
  const all = Array.from({ length: count }, (_, i) => i);
  if (!sizes || sizes.items.length !== count) return { visible: all, folded: [] };
  const { items, gap, more, room } = sizes;
  const width = (list: number[]) =>
    list.reduce((sum, i) => sum + (items[i] ?? 0), 0) + Math.max(0, list.length - 1) * gap;
  if (width(all) <= room + 0.5) return { visible: all, folded: [] };
  const limit = room - more - gap;
  let visible: number[] = keep >= 0 ? [keep] : [];
  for (const i of all) {
    if (i === keep) continue;
    const next = [...visible, i].sort((a, b) => a - b);
    if (width(next) > limit) break;
    visible = next;
  }
  return { visible, folded: all.filter((i) => !visible.includes(i)) };
}
