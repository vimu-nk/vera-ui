import type { FocusEvent, PointerEvent } from "react";
import { cn } from "./cn";
import { prefersReducedMotion, springEasing } from "./motion";

/** Milliseconds before the first one opens. Moving on to the next shows it at once. */
const DELAY = 350;
const GLIDE = springEasing(520, 44);
const EDGE = 8;

/**
 * The one small tooltip that every quiet detail on the page shares: a cut name in full, an exact
 * time, what a mark stands for. It is plain DOM, so a part needs no wrapper and no state for it,
 * and it glides from one thing to the next instead of blinking.
 */
let box: HTMLDivElement | undefined;
let home: HTMLElement | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let closedAt = 0;

function make(): HTMLDivElement {
  const made = document.createElement("div");
  // Screen readers get the same words from the part itself.
  made.setAttribute("aria-hidden", "true");
  made.setAttribute("popover", "manual");
  made.dataset.hintBox = "";
  made.className = cn(
    "pointer-events-none fixed inset-auto top-0 left-0 z-(--vera-z-tooltip) m-0 w-max max-w-96 border-0",
    "rounded-tooltip bg-tooltip-background px-2 py-1 type-helper-01 text-tooltip-text shadow-overlay",
    "break-words whitespace-pre-line transition-opacity duration-fast-02",
  );
  return made;
}

const isCut = (el: Element) => el.scrollWidth > el.clientWidth + 1;

function show(target: HTMLElement, text: string) {
  if (!target.isConnected) return;
  box ??= make();
  const glide = Boolean(home) && !prefersReducedMotion(target);
  if (!box.isConnected) document.body.append(box);
  box.textContent = text;
  box.showPopover?.();
  const at = target.getBoundingClientRect();
  const { width, height } = box.getBoundingClientRect();
  const { clientWidth } = document.documentElement;
  const left = Math.max(
    EDGE,
    Math.min(clientWidth - width - EDGE, at.left + at.width / 2 - width / 2),
  );
  const above = at.top - height - 6;
  const top = above >= EDGE ? above : at.bottom + 6;
  box.style.transition = glide ? `translate ${GLIDE.ms}ms ${GLIDE.easing}` : "";
  box.style.translate = `${Math.round(left)}px ${Math.round(top)}px`;
  if (!home) box.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: "ease-out" });
  home = target;
  addEventListener("scroll", close, { capture: true, passive: true });
  addEventListener("pointerdown", away, true);
  addEventListener("keydown", byKey, true);
}

/** Closes it at once, for example when people start to drag what it is about. */
export function closeHint() {
  close();
}

function close() {
  clearTimeout(timer);
  if (!home) return;
  home = undefined;
  closedAt = Date.now();
  box?.hidePopover?.();
  box?.remove();
  removeEventListener("scroll", close, { capture: true });
  removeEventListener("pointerdown", away, true);
  removeEventListener("keydown", byKey, true);
}

const away = (event: Event) => {
  if (!home?.contains(event.target as Node)) close();
};
const byKey = (event: KeyboardEvent) => {
  if (event.key === "Escape") close();
};

function open(target: HTMLElement, text: string, whenCut: boolean, delay: number) {
  clearTimeout(timer);
  if (whenCut && !isCut(target) && ![...target.querySelectorAll(".truncate")].some(isCut)) return;
  const wait = home || Date.now() - closedAt < 250 ? 0 : delay;
  timer = setTimeout(show, wait, target, text);
}

const leave = () => {
  clearTimeout(timer);
  // Long enough to reach the mark next door, so the tooltip glides there.
  timer = setTimeout(close, 90);
};

/**
 * Props for any element with a detail worth showing: `<span {...hint("December 18, 2026")}>`.
 * Never the only place something is said: the words must also reach screen readers another way.
 *
 * @param whenCut Only shows when the text inside is cut short.
 */
export function hint(text: string | undefined, { whenCut = false }: { whenCut?: boolean } = {}) {
  if (!text) return {};
  return {
    "data-hint": "",
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      const touch = event.pointerType === "touch";
      // Nothing opens under something people drag across the page.
      if (!touch && event.buttons !== 0) return;
      // A tap on a link or a button does what the link or button does.
      if (touch && event.currentTarget.closest("a,button,[role=option],label")) return;
      open(event.currentTarget, text, whenCut, touch ? 0 : DELAY);
    },
    onPointerLeave: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "touch") leave();
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(":focus-visible"))
        open(event.currentTarget, text, whenCut, 0);
    },
    onBlur: close,
  };
}
