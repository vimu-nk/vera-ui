import { type ReactElement, type Ref, useCallback, useLayoutEffect, useRef } from "react";
import { cn } from "./cn";
import { prefersReducedMotion } from "./motion";

/** The edge in front moves first and the edge behind catches up, so the marker stretches. */
const LEAD = "180ms cubic-bezier(0.2, 0, 0, 1)";
const TRAIL = "340ms cubic-bezier(0.2, 0, 0, 1)";
const SETTLE = 400;

/**
 * How far down in the list an item is. Not from its place on the screen: a row that still slides
 * in, or a dialog that still grows, would give a wrong one.
 */
function topIn(box: HTMLElement, item: HTMLElement): number {
  let top = item.offsetTop;
  for (
    let at = item.offsetParent;
    at instanceof HTMLElement && at !== box && box.contains(at);
    at = at.offsetParent
  )
    top += at.offsetTop + at.clientTop;
  return top;
}

export interface MarkerProps {
  /** Which way the list runs. */
  axis: "x" | "y";
  /** Changes when another item becomes current: the marker then glides to it. */
  watch: unknown;
  /** Finds the current item inside the marker's parent. */
  selector?: string;
  /**
   * Also follows the item's starting edge, for lists where nested items are indented. Only for
   * `axis="y"`. @default false
   */
  hug?: boolean;
  /** Shortens the marker at both ends, in pixels. @default 0 */
  inset?: number;
  /** `li` when the parent is a `<ul>`. @default "span" */
  as?: "span" | "li";
  className?: string;
}

/**
 * Vera's needle: one thin bar shared by a whole list, gliding to the item that is current. Put
 * it straight inside a `relative` list. It follows resizes at once and only glides when the
 * current item changes.
 */
export function Marker({
  axis,
  watch,
  selector = '[data-nav-current="true"]',
  hug = false,
  inset = 0,
  as: Tag = "span",
  className,
}: MarkerProps): ReactElement {
  const ref = useRef<HTMLElement>(null);
  const place = useRef<{ start: number; watch: unknown } | null>(null);
  const settled = useRef(0);

  const measure = useCallback(
    (now: unknown) => {
      const marker = ref.current;
      const box = marker?.parentElement;
      if (!marker || !box) return;
      const target = box.querySelector<HTMLElement>(selector);
      // Nothing is current, or it is hidden on this screen size.
      if (!target?.offsetWidth) {
        marker.style.opacity = "0";
        place.current = null;
        return;
      }
      const outer = box.getBoundingClientRect();
      const inner = target.getBoundingClientRect();
      const top = axis === "y" ? topIn(box, target) : 0;
      const [start, end] =
        axis === "y"
          ? [top + inset, box.scrollHeight - top - target.offsetHeight + inset]
          : [
              inner.left - outer.left + box.scrollLeft + inset,
              box.scrollWidth - (inner.right - outer.left + box.scrollLeft) + inset,
            ];
      const before = place.current;
      const moved = before !== null && before.watch !== now;
      if (moved && !prefersReducedMotion(marker)) {
        const forward = start > before.start;
        const [first, last] = axis === "y" ? ["top", "bottom"] : ["left", "right"];
        const across = hug ? `, left ${TRAIL}` : "";
        marker.style.transition = `${first} ${forward ? TRAIL : LEAD}, ${last} ${forward ? LEAD : TRAIL}${across}`;
        settled.current = performance.now() + SETTLE;
      } else if (performance.now() > settled.current) {
        marker.style.transition = "none";
      }
      marker.style.opacity = "1";
      if (axis === "y") {
        marker.style.top = `${start}px`;
        marker.style.bottom = `${end}px`;
        if (hug) marker.style.left = `${inner.left - outer.left}px`;
      } else {
        marker.style.left = `${start}px`;
        marker.style.right = `${end}px`;
      }
      place.current = { start, watch: now };
    },
    [axis, hug, inset, selector],
  );

  const latest = useRef(watch);
  latest.current = watch;
  // Every render, because an item can move when its neighbors change.
  useLayoutEffect(() => measure(watch));
  useLayoutEffect(() => {
    const box = ref.current?.parentElement;
    if (!box || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure(latest.current));
    observer.observe(box);
    for (const child of Array.from(box.children)) observer.observe(child);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <Tag
      ref={ref as Ref<HTMLLIElement & HTMLSpanElement>}
      aria-hidden="true"
      data-nav-marker=""
      className={cn(
        "pointer-events-none absolute",
        axis === "y" ? "w-[3px]" : "h-[3px]",
        className,
      )}
      style={{ opacity: 0 }}
    />
  );
}
