import { type KeyboardEvent, type PointerEvent, type ReactElement, useRef, useState } from "react";
import { cn } from "./cn";
import { holdPointer } from "./hold-pointer";
import { splitterWords } from "./splitter.words";
import { useWords } from "./use-words";

export interface SplitterProps {
  /** What it changes, in Title Case: "Resize Invoices". */
  label: string;
  /** The `id` of the area it changes. */
  controls?: string;
  /** Whether the areas sit side by side (`x`) or one above the other (`y`). */
  axis: "x" | "y";
  /** True when the area it changes comes after the line. */
  after?: boolean;
  /** The size of that area now, in pixels, and how small and large it can be. */
  size: number;
  min: number;
  max: number;
  /** Called while people drag, with a size inside the limits, and the size they asked for. */
  onResize: (size: number, asked: number) => void;
  /** Called once at the end, to remember the size. */
  onDone?: (size: number, asked: number) => void;
  /** Double-click and the Home key put it back. */
  onReset: () => void;
  /** Enter folds the area away, and brings it back. */
  onToggle?: () => void;
  className?: string;
}

/**
 * The line between two areas that people drag to share the space. It takes one pixel of the
 * page, and is easy to grab because its handle is wider than it looks. The arrow keys move it.
 */
export function Splitter({
  label,
  controls,
  axis,
  after = false,
  size,
  min,
  max,
  onResize,
  onDone,
  onReset,
  onToggle,
  className,
}: SplitterProps): ReactElement {
  const words = useWords("splitter", splitterWords);
  const [dragging, setDragging] = useState(false);
  const last = useRef<[number, number] | null>(null);
  const top = Math.max(min, max);
  const clamp = (value: number) => Math.round(Math.min(Math.max(value, min), top));
  const sign = after ? -1 : 1;

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    // Keeps text from being selected. The line still takes the keyboard, for the arrow keys.
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    const line = event.currentTarget;
    const from = axis === "x" ? event.clientX : event.clientY;
    const before = size;
    last.current = null;
    if (!holdPointer(line, event.pointerId)) return;
    setDragging(true);
    const move = (e: globalThis.PointerEvent) => {
      const asked = before + sign * ((axis === "x" ? e.clientX : e.clientY) - from);
      last.current = [clamp(asked), asked];
      onResize(...last.current);
    };
    const up = () => {
      setDragging(false);
      line.removeEventListener("pointermove", move);
      line.removeEventListener("lostpointercapture", up);
      if (last.current) onDone?.(...last.current);
    };
    line.addEventListener("pointermove", move);
    line.addEventListener("lostpointercapture", up);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 64 : 16;
    const [less, more] = axis === "x" ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const to = (value: number) => {
      onResize(clamp(value), clamp(value));
      onDone?.(clamp(value), clamp(value));
    };
    if (event.key === less) to(size - sign * step);
    else if (event.key === more) to(size + sign * step);
    else if (event.key === "Home") onReset();
    else if (event.key === "Enter" && onToggle) onToggle();
    else return;
    event.preventDefault();
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a line that people move has no native element
    <div
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-controls={controls}
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-valuemin={Math.round(min)}
      aria-valuemax={Math.round(top)}
      aria-valuenow={clamp(size)}
      aria-valuetext={words.size(Math.round(size))}
      data-dragging={dragging || undefined}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onDoubleClick={onReset}
      className={cn(
        "group/splitter relative z-(--vera-z-raised) shrink-0 touch-none select-none bg-splitter-line outline-none",
        // The part people can grab, wider than the line.
        "before:absolute before:content-['']",
        // The line that lights up. It waits a moment, so passing over it does not flash.
        "after:absolute after:bg-splitter-line-active after:opacity-0 after:transition-opacity after:duration-fast-02 after:content-['']",
        "hover:after:opacity-100 hover:after:delay-150 focus-visible:after:opacity-100 data-dragging:after:opacity-100 data-dragging:after:delay-0",
        axis === "x"
          ? "w-px cursor-col-resize before:inset-y-0 before:-inset-x-1.5 after:inset-y-0 after:-inset-x-px pointer-coarse:before:-inset-x-3"
          : "h-px cursor-row-resize before:inset-x-0 before:-inset-y-1.5 after:inset-x-0 after:-inset-y-px pointer-coarse:before:-inset-y-3",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-1 rounded-full bg-splitter-grip transition-colors duration-fast-02",
          "group-hover/splitter:bg-splitter-line-active group-focus-visible/splitter:bg-splitter-line-active group-data-dragging/splitter:bg-splitter-line-active",
          axis === "x"
            ? "top-1/2 left-1/2 h-6 w-1 -translate-1/2"
            : "top-1/2 left-1/2 h-1 w-6 -translate-1/2",
        )}
      />
    </div>
  );
}
