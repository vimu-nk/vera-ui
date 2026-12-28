import {
  type RefCallback,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { springEasing } from "./motion";

/**
 * Layers, lowest to highest, from the z tokens. Dialogs and drawers share one layer and stack
 * in the order they open; menus and popovers sit above them, so a menu inside a dialog works.
 */
export const layer = {
  dialog: "z-(--vera-z-dialog)",
  popover: "z-(--vera-z-popover)",
  toast: "z-(--vera-z-toast)",
  tooltip: "z-(--vera-z-tooltip)",
} as const;

/** spring.smooth from the motion tokens: dialogs and side drawers settle without bouncing. */
export const smooth = springEasing(300, 32);

/** CSS variables that carry a spring into Tailwind classes such as `ease-(--vera-spring)`. */
export function springStyle(spring: { easing: string; ms: number }): Record<string, string> {
  return { "--vera-spring": spring.easing, "--vera-spring-ms": `${spring.ms}ms` };
}

const cover = [
  "fixed inset-0 bg-modal-scrim",
  "transition-opacity duration-moderate-01 ease-productive-standard",
  "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-fast-02",
].join(" ");

/**
 * The tinted page cover behind modal overlays: Vera's ink color, never a blur. theme.css finds
 * it by `vera-scrim` to tint the strip where a Windows scrollbar was, which nothing else reaches.
 */
export const scrim = `vera-scrim ${cover}`;

/**
 * Phones: a floating menu or popover becomes a sheet along the bottom edge, full width and
 * within thumb reach. Applied to the Positioner (overrides the inline position) and the Popup.
 */
export const phoneSheetPositioner =
  "max-md:fixed! max-md:inset-x-0! max-md:top-auto! max-md:bottom-0! max-md:transform-none! max-md:w-full!";

export const phoneSheetPopup = [
  "max-md:w-full max-md:max-w-none max-md:max-h-[80dvh] max-md:rounded-b-none max-md:border-x-0 max-md:border-b-0",
  "max-md:pb-[max(0.25rem,env(safe-area-inset-bottom))]",
  "max-md:transition-[opacity,translate] max-md:duration-moderate-02 max-md:ease-expressive-enter",
  "max-md:data-[starting-style]:translate-y-full max-md:data-[starting-style]:scale-100",
  "max-md:data-[ending-style]:translate-y-full max-md:data-[ending-style]:scale-100 max-md:data-[ending-style]:ease-productive-exit",
  "reduced-motion:max-md:data-[starting-style]:translate-y-0 reduced-motion:max-md:data-[ending-style]:translate-y-0",
].join(" ");

/** The scrim shown behind a phone sheet only. */
export const phoneSheetScrim = `${cover} md:hidden`;

/** The grab bar at the top of a sheet. Decorative: sheets close with the scrim, Escape or a swipe. */
export const sheetHandle = "mx-auto mt-1 mb-2 h-1 w-9 shrink-0 rounded-full bg-sheet-handle";

/**
 * Which edges of a scrolling area have more content past them, so headers and footers only
 * draw a dividing line when something is hidden behind them. The area may come later than the part
 * that asks, as in a dialog, so it listens from the moment `ref` gets it. `area` holds it.
 */
export function useScrollEdges<T extends HTMLElement>(): {
  ref: RefCallback<T>;
  area: RefObject<T | null>;
  top: boolean;
  bottom: boolean;
} {
  const area = useRef<T | null>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });
  const ref = useCallback((el: T | null) => {
    area.current = el;
    if (!el) return;
    const measure = () => {
      const top = el.scrollTop > 0;
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    };
    const sizes = new ResizeObserver(measure);
    // The next step of a dialog brings other children.
    const watch = () => {
      sizes.disconnect();
      sizes.observe(el);
      for (const child of Array.from(el.children)) sizes.observe(child);
    };
    const children = new MutationObserver(watch);
    children.observe(el, { childList: true });
    el.addEventListener("scroll", measure, { passive: true });
    watch();
    return () => {
      area.current = null;
      el.removeEventListener("scroll", measure);
      children.disconnect();
      sizes.disconnect();
    };
  }, []);
  return { ref, area, ...edges };
}

/** True when the keyboard event comes from somewhere people type. */
export function isTyping(event: KeyboardEvent): boolean {
  const target = event.target as HTMLElement | null;
  return Boolean(target?.closest("input, textarea, select, [contenteditable='true']"));
}

/**
 * Matches a keyboard event against keys such as `["mod", "k"]` or `["?"]`. `mod` is ⌘ on
 * Apple devices and Ctrl elsewhere; either is accepted.
 */
export function matchesShortcut(event: KeyboardEvent, keys: readonly string[]): boolean {
  const wanted = keys.map((key) => key.toLowerCase());
  const mod = event.metaKey || event.ctrlKey;
  if (wanted.includes("mod") !== mod) return false;
  if (wanted.includes("alt") !== event.altKey) return false;
  const main = wanted.filter((part) => !["mod", "shift", "alt", "ctrl", "meta"].includes(part));
  // Shifted characters such as "?" already include Shift, so only check it for letters.
  const key = event.key.toLowerCase();
  if (/^[a-z0-9]$/.test(key) && wanted.includes("shift") !== event.shiftKey) return false;
  return main.length === 1 && main[0] === key;
}

/**
 * Runs `handler` when the keys are pressed anywhere on the page. Ignored while typing in a
 * field, unless the shortcut uses `mod` (Ctrl K works from inside a search box too).
 */
export function useShortcut(
  keys: readonly string[] | undefined,
  handler: (event: KeyboardEvent) => void,
  enabled = true,
): void {
  const saved = useRef(handler);
  saved.current = handler;
  const signature = keys?.join("+") ?? "";
  useEffect(() => {
    if (!enabled || !signature) return;
    const parts = signature.split("+");
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (!parts.includes("mod") && isTyping(event)) return;
      if (!matchesShortcut(event, parts)) return;
      event.preventDefault();
      saved.current(event);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [signature, enabled]);
}

const FIELD = [
  "input:not([type=hidden])",
  "textarea",
  "select",
  "[contenteditable=true]",
  ...["combobox", "radio", "checkbox", "switch", "slider"].map((role) => `[role=${role}]`),
].join(",");

/**
 * Where people start in a window with a form: its first field that can be used, or the place the
 * app has focused already. Nothing when there is no field.
 */
export function firstField(body: HTMLElement | null): HTMLElement | null {
  if (!body) return null;
  const now = document.activeElement;
  if (now instanceof HTMLElement && body.contains(now)) return now;
  return (
    Array.from(body.querySelectorAll<HTMLElement>(FIELD)).find(
      (field) =>
        field.getClientRects().length > 0 &&
        !field.matches(":disabled, [aria-disabled=true], [tabindex='-1'], [aria-hidden=true] *"),
    ) ?? null
  );
}

/** Centers a modal window, with room around it. */
export const modalViewport = "fixed inset-0 flex items-center justify-center p-4";

/** A modal window: Dialog, Alert Dialog, Keyboard Shortcuts, Command Palette. */
export const modalSurface = [
  "relative flex max-h-[calc(100dvh-2rem)] w-full flex-col rounded-modal border border-modal-border",
  "bg-modal-background text-modal-text shadow-dialog outline-none",
].join(" ");

/** Windows rise a little and settle on the smooth spring; closing is a quicker fade. */
export const modalMotion = [
  "transition-[opacity,translate] duration-(--vera-spring-ms) ease-(--vera-spring)",
  "data-[starting-style]:translate-y-3 data-[starting-style]:opacity-0",
  "data-[ending-style]:translate-y-1 data-[ending-style]:opacity-0",
  "data-[ending-style]:duration-fast-02 data-[ending-style]:ease-productive-exit",
  "reduced-motion:data-[starting-style]:translate-y-0 reduced-motion:data-[ending-style]:translate-y-0",
].join(" ");

export const modalTitle = "type-heading-03 text-modal-title";
export const modalDescription = "type-body-01 text-modal-text";
