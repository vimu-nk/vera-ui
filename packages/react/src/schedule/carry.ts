import type { PointerEvent as ReactPointerEvent } from "react";
import { cn } from "../lib/cn";
import type { TagColor } from "../tag/tag";
import { type Point, trackDrag } from "./drag";
import { eventColors } from "./event-colors";

/** Something on its way from one part of the page to another, such as a job without a time. */
export interface Carried {
  id: string;
  title: string;
  minutes: number;
  color?: TagColor;
}

interface CarryTarget {
  element: () => HTMLElement | null;
  /** Called while it is above, and with null when it leaves. */
  over: (carried: Carried, at: Point | null) => void;
  /** Returns true when it stays there. */
  drop: (carried: Carried, at: Point) => boolean;
}

const targets = new Set<CarryTarget>();

/** Lets a schedule take in what people drag onto it. Returns a function that stops it. */
export function takeIn(target: CarryTarget): () => void {
  targets.add(target);
  return () => {
    targets.delete(target);
  };
}

/** Starts a drag that can end on any schedule on the page. */
export function carry(
  event: ReactPointerEvent,
  carried: Carried,
  onChange: (carrying: boolean) => void,
): void {
  let chip: HTMLElement | undefined;
  let above: CarryTarget | undefined;
  trackDrag(event, {
    onStart: () => {
      onChange(true);
      chip = document.createElement("div");
      chip.setAttribute("aria-hidden", "true");
      chip.className = cn(
        "pointer-events-none fixed top-0 left-0 z-(--vera-z-tooltip) max-w-60 truncate rounded-event border px-2 py-1.5 type-body-compact-01 font-medium shadow-dragged transition-opacity duration-fast-02",
        eventColors[carried.color ?? "blue"].light,
      );
      chip.textContent = carried.title;
      document.body.append(chip);
    },
    onMove: (at) => {
      if (chip) chip.style.translate = `${at.x + 10}px ${at.y - 16}px`;
      const next = [...targets].find((target) => {
        const box = target.element()?.getBoundingClientRect();
        return (
          box && at.x >= box.left && at.x <= box.right && at.y >= box.top && at.y <= box.bottom
        );
      });
      if (above && above !== next) above.over(carried, null);
      above = next;
      above?.over(carried, at);
      // The schedule draws it itself, in the place it would get.
      if (chip) chip.style.opacity = above ? "0" : "1";
    },
    onEnd: (dropped, at) => {
      chip?.remove();
      if (dropped) above?.drop(carried, at);
      above?.over(carried, null);
      onChange(false);
    },
  });
}
