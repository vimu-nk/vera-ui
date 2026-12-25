import { useEffect, useState } from "react";

/** Milliseconds that something stays while it folds away. */
export const LEAVE = 240;

/**
 * Keeps what was taken out of a list for a moment, in its old place, so it can fold away instead
 * of vanishing.
 */
export function useLeaving<T extends { id: string }>(
  items: readonly T[],
): readonly { item: T; leaving: boolean }[] {
  const [before, setBefore] = useState(items);
  const [gone, setGone] = useState<readonly { item: T; after: string | null }[]>([]);
  if (before !== items) {
    setBefore(items);
    const left = before.flatMap((item, i) =>
      items.some((each) => each.id === item.id) ? [] : [{ item, after: before[i - 1]?.id ?? null }],
    );
    const back = gone.filter(({ item }) => !items.some((each) => each.id === item.id));
    if (left.length > 0 || back.length !== gone.length) setGone([...back, ...left]);
  }
  useEffect(() => {
    if (gone.length === 0) return;
    const timer = setTimeout(() => setGone([]), LEAVE);
    return () => clearTimeout(timer);
  }, [gone]);
  if (gone.length === 0) return items.map((item) => ({ item, leaving: false }));
  const all = items.map((item) => ({ item, leaving: false }));
  for (const { item, after } of gone) {
    const at = after === null ? -1 : all.findIndex((each) => each.item.id === after);
    all.splice(at + 1, 0, { item, leaving: true });
  }
  return all;
}

/** Folds something away: put it on the element, with one child that has `min-h-0`. */
export const folding = (leaving: boolean): string =>
  `grid transition-[grid-template-rows,opacity] duration-moderate-01 ease-productive-standard reduced-motion:transition-none ${leaving ? "pointer-events-none grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]"}`;
