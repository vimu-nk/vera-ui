import { type RefObject, useCallback, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";
import { smooth } from "./overlay";

/**
 * Lets things slide to their new places when a list or a grid changes order. Mark each one with
 * `data-flip={id}` inside a container that is `position: relative`. New ones rise into place.
 * Call the returned function before a change that people already see, such as the end of a drag.
 */
export function useFlip(container: RefObject<HTMLElement | null>): (id?: string) => void {
  const places = useRef<Map<string, { x: number; y: number }> | null>(null);
  const still = useRef<string | boolean>(false);

  // Runs after every render: it costs one read per item, and only moves what has moved.
  useLayoutEffect(() => {
    const box = container.current;
    if (!box) return;
    const before = places.current;
    const now = new Map<string, { x: number; y: number }>();
    const skip = still.current;
    still.current = false;
    const quiet = prefersReducedMotion(box);
    for (const el of box.querySelectorAll<HTMLElement>("[data-flip]")) {
      const id = el.dataset.flip ?? "";
      const at = { x: el.offsetLeft, y: el.offsetTop };
      now.set(id, at);
      if (!before || quiet || !el.animate || skip === true) continue;
      const was = before.get(id);
      const timing = { duration: smooth.ms, easing: smooth.easing };
      if (!was) {
        el.animate(
          [
            { opacity: 0, translate: "0 12px" },
            { opacity: 1, translate: "0 0" },
          ],
          timing,
        );
      } else if (id !== skip && (was.x !== at.x || was.y !== at.y)) {
        el.animate(
          [{ translate: `${was.x - at.x}px ${was.y - at.y}px` }, { translate: "0 0" }],
          timing,
        );
      }
    }
    places.current = now;
  });

  return useCallback((id?: string) => {
    still.current = id ?? true;
  }, []);
}
