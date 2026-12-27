import { prefersReducedMotion } from "@vera-ui/react/kit";
import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Bounds, type Camera, flight, keepIn, type Size, worldSize } from "./camera";

export interface CameraControl {
  camera: Camera;
  /** Goes there at once. */
  jump: (to: Camera) => void;
  /** Flies there, or jumps for people who asked for less motion. */
  fly: (to: Camera) => void;
  /** Moves by pixels. */
  nudge: (x: number, y: number) => void;
  zoomBy: (by: number, around?: { x: number; y: number }) => void;
  moving: boolean;
}

/**
 * Moves the view with a mouse, a finger, a trackpad and the wheel. The page keeps scrolling over
 * a map until people press it or hold Ctrl, so nobody gets stuck in a map on the way down.
 */
export function useCamera(
  box: RefObject<HTMLElement | null>,
  size: Size,
  start: Camera,
  most: number,
  onPageScroll: (how: "wheel" | "touch") => void,
  within?: Bounds,
): CameraControl {
  const [camera, setCamera] = useState(start);
  const [moving, setMoving] = useState(false);
  const now = useRef(camera);
  const frame = useRef(0);
  const sizes = useRef({ size, most, onPageScroll, within });
  sizes.current = { size, most, onPageScroll, within };

  const jump = useCallback((to: Camera) => {
    const { size, most, within } = sizes.current;
    now.current = keepIn(to, size, most, within);
    setCamera(now.current);
  }, []);
  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setMoving(false);
  }, []);
  const fly = useCallback(
    (to: Camera) => {
      cancelAnimationFrame(frame.current);
      const { size, most, within } = sizes.current;
      const goal = keepIn(to, size, most, within);
      if (prefersReducedMotion(box.current)) return jump(goal);
      const { at, ms } = flight(now.current, goal, sizes.current.size);
      const began = performance.now();
      setMoving(true);
      const step = (time: number) => {
        const t = Math.min(1, Math.max(0, (time - began) / ms));
        // Starts and lands softly.
        const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
        jump(t >= 1 ? goal : at(eased));
        if (t < 1) frame.current = requestAnimationFrame(step);
        else setMoving(false);
      };
      frame.current = requestAnimationFrame(step);
    },
    [box, jump],
  );
  const nudge = useCallback(
    (x: number, y: number) => {
      const world = worldSize(now.current.zoom);
      jump({ ...now.current, x: now.current.x - x / world, y: now.current.y - y / world });
    },
    [jump],
  );
  const zoomBy = useCallback(
    (by: number, around?: { x: number; y: number }) => {
      const { size, most, within } = sizes.current;
      const from = now.current;
      const { zoom } = keepIn({ ...from, zoom: from.zoom + by }, size, most, within);
      if (!around) return jump({ ...from, zoom });
      // The spot under the pointer stays under the pointer.
      const x = around.x - size.width / 2;
      const y = around.y - size.height / 2;
      const a = worldSize(from.zoom);
      const b = worldSize(zoom);
      jump({ x: from.x + x / a - x / b, y: from.y + y / a - y / b, zoom });
    },
    [jump],
  );

  // A new size keeps the middle where it was, and a new area takes the map into it.
  const key = `${size.width} ${size.height} ${within}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: only another size or area matters here
  useLayoutEffect(() => {
    if (size.width > 0) jump(now.current);
  }, [key, jump]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const spots = new Map<number, { x: number; y: number }>();
    let entered = false;
    let last = { x: 0, y: 0, time: 0 };
    let speed = { x: 0, y: 0 };
    let gap = 0;
    let far = 0;
    const local = (x: number, y: number) => {
      const area = el.getBoundingClientRect();
      return { x: x - area.left, y: y - area.top };
    };
    const middle = () => {
      const all = [...spots.values()];
      return {
        x: all.reduce((sum, each) => sum + each.x, 0) / all.length,
        y: all.reduce((sum, each) => sum + each.y, 0) / all.length,
      };
    };
    const spread = () => {
      const [a, b] = [...spots.values()];
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
    };
    const down = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target as HTMLElement).closest("[data-map-still]")) return;
      stop();
      spots.set(event.pointerId, { x: event.clientX, y: event.clientY });
      last = { ...middle(), time: event.timeStamp };
      gap = spread();
      speed = { x: 0, y: 0 };
      far = 0;
    };
    const move = (event: PointerEvent) => {
      if (!spots.has(event.pointerId)) return;
      spots.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const at = middle();
      const by = { x: at.x - last.x, y: at.y - last.y };
      // One finger scrolls the page, two move the map.
      if (event.pointerType === "touch" && spots.size < 2 && !el.hasAttribute("data-free")) {
        far += Math.hypot(by.x, by.y);
        last = { ...at, time: event.timeStamp };
        if (far > 24) sizes.current.onPageScroll("touch");
        return;
      }
      far += Math.hypot(by.x, by.y);
      if (far < 4) return;
      if (!el.hasAttribute("data-moving")) {
        el.setAttribute("data-moving", "");
        if (event.pointerType === "mouse") el.setPointerCapture(event.pointerId);
      }
      nudge(by.x, by.y);
      const wide = spread();
      if (gap > 0 && wide > 0) zoomBy(Math.log2(wide / gap), local(at.x, at.y));
      gap = wide;
      const time = Math.max(1, event.timeStamp - last.time);
      speed = { x: speed.x * 0.6 + (by.x / time) * 0.4, y: speed.y * 0.6 + (by.y / time) * 0.4 };
      last = { ...at, time: event.timeStamp };
    };
    const up = (event: PointerEvent) => {
      if (!spots.delete(event.pointerId)) return;
      if (spots.size > 0) {
        last = { ...middle(), time: event.timeStamp };
        gap = spread();
        return;
      }
      if (!el.hasAttribute("data-moving")) return;
      // The click that ends a drag does nothing.
      requestAnimationFrame(() => el.removeAttribute("data-moving"));
      const quick = Math.hypot(speed.x, speed.y) > 0.25 && event.timeStamp - last.time < 60;
      if (!quick || event.type === "pointercancel" || prefersReducedMotion(el)) return;
      let before = performance.now();
      const glide = (time: number) => {
        const ms = Math.min(40, time - before);
        before = time;
        nudge(speed.x * ms, speed.y * ms);
        const slower = Math.exp(-ms / 160);
        speed = { x: speed.x * slower, y: speed.y * slower };
        if (Math.hypot(speed.x, speed.y) > 0.02) frame.current = requestAnimationFrame(glide);
      };
      frame.current = requestAnimationFrame(glide);
    };
    const wheel = (event: WheelEvent) => {
      if ((event.target as HTMLElement).closest("[data-map-scrolls]")) return;
      const pinch = event.ctrlKey || event.metaKey;
      if (!pinch && !entered && !el.hasAttribute("data-free"))
        return sizes.current.onPageScroll("wheel");
      event.preventDefault();
      cancelAnimationFrame(frame.current);
      const lines = event.deltaMode === 1 ? 18 : 1;
      zoomBy(
        -Math.max(-60, Math.min(60, event.deltaY * lines)) * (event.ctrlKey ? 0.012 : 0.0045),
        local(event.clientX, event.clientY),
      );
    };
    const press = () => {
      entered = true;
    };
    const leave = () => {
      entered = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerleave", leave);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(frame.current);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("pointerleave", leave);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [box, nudge, stop, zoomBy]);

  return { camera, jump, fly, nudge, zoomBy, moving };
}
