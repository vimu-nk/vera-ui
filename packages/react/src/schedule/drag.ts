import type { PointerEvent as ReactPointerEvent } from "react";

export interface Point {
  x: number;
  y: number;
}

interface DragPlan {
  /** Runs once, when a press turns into a drag. */
  onStart: () => void;
  onMove: (at: Point) => void;
  /** `dropped` is false after Escape, or when the browser takes the pointer away. */
  onEnd: (dropped: boolean, at: Point) => void;
  /** Boxes that scroll along when the pointer comes near their edge. */
  scrolls?: () => readonly (HTMLElement | null | undefined)[];
}

const EDGE = 44;
const HOLD = 260;
let lastDrag = 0;

/** True for the click that ends a drag, which should do nothing. */
export const justDragged = (): boolean => Date.now() - lastDrag < 120;

/** How far to scroll along one side, given how near the pointer is to its two ends. */
function pull(at: number, start: number, end: number): number {
  if (at < start + EDGE) return -Math.min(16, 2 + (start + EDGE - at) / 3);
  if (at > end - EDGE) return Math.min(16, 2 + (at - end + EDGE) / 3);
  return 0;
}

/**
 * Follows a pointer from a press to a drop. With a mouse, a few pixels make it a drag. With a
 * finger people hold for a moment first, so a swipe still scrolls the page.
 */
export function trackDrag(event: ReactPointerEvent, plan: DragPlan): void {
  if (event.button !== 0) return;
  const pointer = event.pointerId;
  const touch = event.pointerType === "touch";
  // Touches keep going to what the finger came down on, also when that has left the page since.
  const target = event.target as HTMLElement;
  const origin = { x: event.clientX, y: event.clientY };
  let at: Point = origin;
  let on = false;
  let frame = 0;
  let hold: ReturnType<typeof setTimeout> | undefined;

  const creep = () => {
    frame = requestAnimationFrame(creep);
    let moved = false;
    for (const box of plan.scrolls?.() ?? []) {
      if (!box) continue;
      const area = box.getBoundingClientRect();
      const top = Math.max(0, area.top);
      const bottom = Math.min(innerHeight, area.bottom);
      const left = Math.max(0, area.left);
      const right = Math.min(innerWidth, area.right);
      const { overflowX, overflowY } = getComputedStyle(box);
      const inside = at.x > left - EDGE && at.x < right + EDGE;
      const by = {
        left:
          overflowX !== "hidden" && box.scrollWidth > box.clientWidth ? pull(at.x, left, right) : 0,
        top:
          inside && overflowY !== "hidden" && box.scrollHeight > box.clientHeight
            ? pull(at.y, top, bottom)
            : 0,
      };
      if (by.left === 0 && by.top === 0) continue;
      const before = [box.scrollLeft, box.scrollTop];
      box.scrollBy({ ...by, behavior: "instant" });
      moved ||= box.scrollLeft !== before[0] || box.scrollTop !== before[1];
    }
    if (moved) plan.onMove(at);
  };
  const begin = () => {
    on = true;
    document.documentElement.style.setProperty("user-select", "none");
    plan.onStart();
    plan.onMove(at);
    frame = requestAnimationFrame(creep);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    at = { x: e.clientX, y: e.clientY };
    if (!on) {
      const far = Math.hypot(at.x - origin.x, at.y - origin.y);
      if (touch) {
        if (far > 8) stop(e);
        return;
      }
      if (far < 4) return;
      begin();
    }
    e.preventDefault();
    plan.onMove(at);
  };
  // The page would scroll under a finger that carries something.
  const still = (e: TouchEvent) => {
    if (on) e.preventDefault();
  };
  const stop = (e: PointerEvent | KeyboardEvent) => {
    if (e instanceof KeyboardEvent && (!on || e.key !== "Escape")) return;
    if (e instanceof PointerEvent && e.pointerId !== pointer) return;
    clearTimeout(hold);
    cancelAnimationFrame(frame);
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", stop);
    removeEventListener("pointercancel", stop);
    removeEventListener("keydown", stop, true);
    target.removeEventListener("touchmove", still);
    document.documentElement.style.removeProperty("user-select");
    if (!on) return;
    on = false;
    lastDrag = Date.now();
    if (e.type === "keydown") {
      e.preventDefault();
      e.stopPropagation();
    }
    plan.onEnd(e.type === "pointerup", at);
  };
  if (touch) {
    hold = setTimeout(begin, HOLD);
    target.addEventListener("touchmove", still, { passive: false });
  }
  addEventListener("pointermove", move);
  addEventListener("pointerup", stop);
  addEventListener("pointercancel", stop);
  addEventListener("keydown", stop, true);
}
