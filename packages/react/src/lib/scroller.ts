import { type RefCallback, useCallback, useEffect, useState } from "react";
import { useMediaQuery } from "./media";

/** The part of the page that scrolls, or null for the window. */
export function scrollerOf(element: HTMLElement): HTMLElement | null {
  for (let el: HTMLElement | null = element; el; el = el.parentElement) {
    if (el === document.body || el === document.documentElement) return null;
    if (/(auto|scroll)/.test(getComputedStyle(el).overflowY)) return el;
  }
  return null;
}

/**
 * True once an element has scrolled past the edge of whatever scrolls around it. Give the ref to
 * a 1px marker right before a sticky bar (`"top"`) or right after one (`"bottom"`), because the
 * bar itself never leaves the view.
 */
export function usePassed<T extends HTMLElement>(
  edge: "top" | "bottom",
  /** Room already taken at that edge, such as a header that stays above. */
  offset = 0,
): [RefCallback<T>, boolean] {
  const [node, setNode] = useState<T | null>(null);
  const [passed, setPassed] = useState(false);
  // An App Shell scrolls its content on wide screens, and the window on phones.
  const phone = useMediaQuery("(width < 42rem)");

  // biome-ignore lint/correctness/useExhaustiveDependencies: a phone has another scroller
  useEffect(() => {
    if (!node || typeof IntersectionObserver === "undefined") return;
    const margin = Math.round(-offset);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.rootBounds) return;
        const { boundingClientRect: at, rootBounds: room } = entry;
        setPassed(edge === "top" ? at.top < room.top : at.bottom > room.bottom + 1);
      },
      {
        root: scrollerOf(node),
        rootMargin: edge === "top" ? `${margin}px 0px 0px 0px` : `0px 0px ${margin}px 0px`,
        threshold: [0, 1],
      },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node, edge, offset, phone]);

  return [useCallback((el: T | null) => setNode(el), []), passed];
}
