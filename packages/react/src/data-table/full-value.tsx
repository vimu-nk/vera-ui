import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { type ReactElement, type RefObject, useEffect, useRef, useState } from "react";
import { cn } from "../lib/cn";
import { popupMotion } from "../tooltip/tooltip";

/** Milliseconds before the first one opens. The next opens at once, for scanning down a column. */
const DELAY = 400;
/** Time to move the pointer onto the text itself, to read or copy it. */
const GRACE = 150;

interface Cut {
  cell: HTMLElement;
  lines: readonly string[];
}

/** The texts in a cell that end in "…", in full. */
function cutIn(cell: HTMLElement): string[] {
  const lines: string[] = [];
  for (const el of cell.querySelectorAll<HTMLElement>("*")) {
    if (el.scrollWidth <= el.clientWidth + 1 || el.closest("[data-hint]")) continue;
    if (getComputedStyle(el).textOverflow !== "ellipsis") continue;
    const copy = el.cloneNode(true) as HTMLElement;
    for (const hidden of copy.querySelectorAll(".sr-only")) hidden.remove();
    const text = copy.textContent?.trim();
    // A cut line inside another cut line says the same thing.
    if (text && !lines.some((line) => line.includes(text))) lines.push(text);
  }
  return lines;
}

/**
 * Shows a value in full when it is cut and people point at it, tap it, or reach it with the
 * keyboard. One for the whole table, so ten thousand cells cost nothing. Screen readers always
 * read the full value from the cell itself.
 */
export function FullValue({ within }: { within: RefObject<HTMLElement | null> }): ReactElement {
  const [cut, setCut] = useState<Cut | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const live = useRef({ open: false, closedAt: 0, cell: null as HTMLElement | null });

  const hold = () => clearTimeout(timer.current);
  const close = (after = 0) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (live.current.open) live.current.closedAt = Date.now();
      live.current.open = false;
      live.current.cell = null;
      setOpen(false);
    }, after);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: everything it uses lives in refs
  useEffect(() => {
    const el = within.current;
    if (!el) return;
    const show = (cell: HTMLElement, delay: number) => {
      const lines = cutIn(cell);
      if (lines.length === 0) return close(live.current.open ? GRACE : 0);
      clearTimeout(timer.current);
      const now = live.current;
      now.cell = cell;
      const wait = now.open || Date.now() - now.closedAt < 300 ? 0 : delay;
      timer.current = setTimeout(() => {
        now.open = true;
        setCut({ cell, lines });
        setOpen(true);
      }, wait);
    };
    const cellOf = (target: EventTarget | null) =>
      (target as HTMLElement | null)?.closest?.<HTMLElement>("td,th,dd,[data-cut-home]") ?? null;
    const over = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.buttons > 0) return;
      const cell = cellOf(event.target);
      if (cell && cell === live.current.cell) return hold();
      if (cell && el.contains(cell)) show(cell, DELAY);
      else close(GRACE);
    };
    const leave = () => close(GRACE);
    const focus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const cell = target.matches(":focus-visible") ? cellOf(target) : null;
      if (cell) show(cell, DELAY);
    };
    const tap = (event: MouseEvent) => {
      if ((event as PointerEvent).pointerType !== "touch") return close();
      const target = event.target as HTMLElement;
      const cell = target.closest("a,button,input") ? null : cellOf(target);
      if (cell) show(cell, 0);
      else close();
    };
    const away = () => close();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && live.current.open) close();
    };
    el.addEventListener("pointerover", over);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", focus);
    el.addEventListener("focusout", away);
    el.addEventListener("click", tap);
    el.addEventListener("scroll", away, { capture: true, passive: true });
    window.addEventListener("scroll", away, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      clearTimeout(timer.current);
      el.removeEventListener("pointerover", over);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", focus);
      el.removeEventListener("focusout", away);
      el.removeEventListener("click", tap);
      el.removeEventListener("scroll", away, { capture: true });
      window.removeEventListener("scroll", away);
      window.removeEventListener("keydown", key);
    };
  }, [within]);

  return (
    <BaseTooltip.Root open={open} onOpenChange={(next) => !next && close()}>
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          anchor={cut?.cell}
          side="top"
          align="start"
          alignOffset={4}
          sideOffset={2}
          collisionPadding={8}
          className="z-(--vera-z-tooltip)"
        >
          <BaseTooltip.Popup
            data-full-value=""
            onPointerEnter={hold}
            onPointerLeave={() => close(GRACE)}
            className={cn(
              "flex max-w-96 flex-col gap-0.5 rounded-tooltip bg-tooltip-background px-2 py-1",
              "break-words type-helper-01 text-tooltip-text shadow-overlay",
              popupMotion,
            )}
          >
            {cut?.lines.map((line) => (
              <span key={line} className="whitespace-pre-line">
                {line}
              </span>
            ))}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
