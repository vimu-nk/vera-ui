import { useCallback, useRef } from "react";
import { prefersReducedMotion } from "./motion";

const DISTANCE = 24;
/** duration.moderate.02 and easing.expressive.enter from the motion tokens. */
const TIMING = { duration: 240, easing: "cubic-bezier(0, 0, 0.1, 1)" } as const;

/**
 * Motion for stepping through records or steps in place: the new content slides in from the
 * side it came from (`1` forward, `-1` back) while the frame around it stays still. Steps in
 * quick succession, such as a held key, swap instantly so the content never flickers. Reduced
 * motion keeps the fade and drops the slide.
 */
export function useStepMotion(axis: "x" | "y") {
  const last = useRef(Number.NEGATIVE_INFINITY);
  const running = useRef<Animation[]>([]);
  return useCallback(
    (direction: 1 | -1, ...elements: (HTMLElement | null)[]) => {
      const now = performance.now();
      const quick = now - last.current < TIMING.duration;
      last.current = now;
      for (const animation of running.current) animation.cancel();
      running.current = [];
      if (quick) return;
      const still = prefersReducedMotion(elements.find(Boolean));
      const offset = still ? 0 : direction * DISTANCE;
      const from = axis === "x" ? `${offset}px 0` : `0 ${offset}px`;
      for (const element of elements) {
        // Not every test environment has the Web Animations API.
        if (!element?.animate) continue;
        running.current.push(
          element.animate(
            [
              { opacity: 0, translate: from },
              { opacity: 1, translate: "0 0" },
            ],
            TIMING,
          ),
        );
      }
    },
    [axis],
  );
}
