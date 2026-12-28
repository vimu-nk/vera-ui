import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useRef,
  useState,
} from "react";

export interface Dragging {
  id: string;
  /** How far the pointer has moved along the list, in pixels. */
  by: number;
  /** The place it would land in, among the items that can move. */
  to: number;
  from: number;
}

export interface ReorderOptions {
  axis: "x" | "y";
  /** Holds the items. Each one has `data-reorder={id}`. */
  container: RefObject<HTMLElement | null>;
  /** The items that can trade places, in order. */
  ids: (id: string) => readonly string[];
  onMove: (id: string, to: number) => void;
  /** What scrolls when the pointer nears its edge. For `axis="y"`. @default the page */
  scroller?: () => HTMLElement | null;
}

/** How near an edge the list starts to scroll, and how fast, in pixels. */
const EDGE = 48;
const SPEED = 14;

/** How far a pointer travels before a press becomes a drag. */
const THRESHOLD = 5;

/**
 * Drag to reorder, for lists and table headers. It only follows the pointer and says where the
 * item would land: the part using it draws that, and always offers a way without dragging.
 */
export function useReorder({ axis, container, ids, onMove, scroller }: ReorderOptions): {
  dragging: Dragging | null;
  /** Put on the handle, with the item's id. */
  start: (event: ReactPointerEvent, id: string) => void;
  /** True for the click that ends a drag, which should do nothing. */
  justDragged: () => boolean;
} {
  const [dragging, setDragging] = useState<Dragging | null>(null);
  const ended = useRef(0);

  const start = (event: ReactPointerEvent, id: string) => {
    if (event.button !== 0 || !container.current) return;
    const list = ids(id);
    const from = list.indexOf(id);
    if (from < 0 || list.length < 2) return;
    const along = (e: { clientX: number; clientY: number }) =>
      axis === "x" ? e.clientX : e.clientY;
    const origin = along(event);
    const pointer = event.pointerId;
    const boxes = list.map((each) => {
      const box = container.current
        ?.querySelector(`[data-reorder="${CSS.escape(each)}"]`)
        ?.getBoundingClientRect();
      if (!box) return { start: 0, end: 0 };
      return axis === "x"
        ? { start: box.left, end: box.right }
        : { start: box.top, end: box.bottom };
    });
    let now: Dragging | null = null;
    // Scrolling moves the list under the pointer, so it counts as part of the drag.
    const inner = axis === "y" ? scroller?.() : null;
    const scrolled = () => (axis === "x" ? 0 : inner ? inner.scrollTop : window.scrollY);
    const began = scrolled();
    let place = origin;
    let frame = 0;

    const follow = () => {
      const at = place + scrolled() - began;
      const by = at - origin;
      if (!now && Math.abs(by) < THRESHOLD) return;
      let to = boxes.findIndex((box) => at < (box.start + box.end) / 2);
      if (to < 0) to = boxes.length;
      // Taking the item out moves everything after it one place back.
      if (to > from) to -= 1;
      now = { id, by, to, from };
      setDragging(now);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      place = along(e);
      follow();
      if (now) e.preventDefault();
    };
    const creep = () => {
      frame = requestAnimationFrame(creep);
      if (!now) return;
      const box = inner?.getBoundingClientRect();
      const [top, bottom] = [
        Math.max(0, box?.top ?? 0),
        Math.min(innerHeight, box?.bottom ?? innerHeight),
      ];
      const near = Math.max(0, top + EDGE - place) - Math.max(0, place - bottom + EDGE);
      if (near === 0) return;
      const step = -Math.sign(near) * Math.min(SPEED, 2 + Math.abs(near) / 4);
      const before = scrolled();
      (inner ?? window).scrollBy({ top: step, behavior: "instant" });
      if (scrolled() !== before) follow();
    };
    if (axis === "y") frame = requestAnimationFrame(creep);
    const stop = (e: PointerEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e instanceof PointerEvent && e.pointerId !== pointer) return;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("keydown", stop, true);
      if (now) {
        ended.current = Date.now();
        if (e.type === "pointerup" && now.to !== now.from) onMove(id, now.to);
        if (e.type === "keydown") {
          e.preventDefault();
          e.stopPropagation();
        }
      }
      setDragging(null);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("keydown", stop, true);
  };

  return { dragging, start, justDragged: () => Date.now() - ended.current < 80 };
}

/** While one row is dragged, the others step aside by its height. For `axis="y"`. */
export function stepAside(
  list: HTMLElement | null,
  dragging: Dragging | null,
  id: string,
  index: number,
): CSSProperties | undefined {
  if (!dragging) return undefined;
  if (dragging.id === id) return { translate: `0 ${dragging.by}px` };
  const { from, to } = dragging;
  const moved = list?.querySelector<HTMLElement>(`[data-reorder="${CSS.escape(dragging.id)}"]`);
  const height = moved?.offsetHeight ?? 40;
  if (index > from && index <= to) return { translate: `0 ${-height}px` };
  if (index < from && index >= to) return { translate: `0 ${height}px` };
  return undefined;
}
