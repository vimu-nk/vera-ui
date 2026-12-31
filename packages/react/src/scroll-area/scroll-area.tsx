import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { type ReactElement, type ReactNode, type Ref, useEffect, useRef } from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "../lib/refs";
import { scrollFocus } from "../lib/scroll-focus";

export interface ScrollAreaProps {
  children: ReactNode;
  /** Names what scrolls, for screen readers: "Terms of Service". */
  label?: string;
  /** Which way it scrolls. @default "vertical" */
  direction?: "vertical" | "horizontal" | "both";
  /** How tall it may grow before it scrolls. Or size it with `className`. */
  maxHeight?: number | string;
  /** Fades the edges where there is more to see. @default true */
  fade?: boolean;
  /** Keeps the scrollbar in view, instead of showing it on hover and while scrolling. */
  scrollbar?: "auto" | "always";
  /** The part that scrolls, to scroll it from code. */
  ref?: Ref<HTMLDivElement>;
  className?: string;
  /** Of the content. */
  contentClassName?: string;
}

const FADE = {
  vertical:
    "[mask-image:linear-gradient(to_bottom,transparent_0,black_min(1.75rem,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(1.75rem,var(--scroll-area-overflow-y-end,0px))),transparent_100%)]",
  horizontal:
    "[mask-image:linear-gradient(to_right,transparent_0,black_min(1.75rem,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(1.75rem,var(--scroll-area-overflow-x-end,0px))),transparent_100%)]",
} as const;

/**
 * A box that scrolls by itself, with slim scrollbars that look the same on every computer. Its
 * edges fade where more is hidden, so nobody misses the rest. For a list in a panel, a long
 * agreement or a wide row of cards; the page itself keeps the browser's own scrollbar.
 */
export function ScrollArea({
  children,
  label,
  direction = "vertical",
  maxHeight,
  fade = true,
  scrollbar = "auto",
  ref,
  className,
  contentClassName,
}: ScrollAreaProps): ReactElement {
  const box = useRef<HTMLDivElement>(null);
  // In the Tab order only when nothing inside can be reached with the keyboard.
  useEffect(() => scrollFocus(box.current), []);
  const bar = (orientation: "vertical" | "horizontal") => (
    <BaseScrollArea.Scrollbar
      orientation={orientation}
      className={cn(
        "group/bar z-1 flex touch-none select-none justify-center p-0.5",
        orientation === "vertical" ? "w-2.5" : "h-2.5 flex-col",
        scrollbar === "auto" &&
          "opacity-0 transition-opacity duration-moderate-01 data-hovering:opacity-100 data-scrolling:opacity-100 data-scrolling:duration-0",
      )}
    >
      <BaseScrollArea.Thumb
        className={cn(
          "rounded-full bg-scroll-thumb transition-colors duration-fast-02 group-hover/bar:bg-scroll-thumb-hover",
          orientation === "vertical" ? "w-full" : "h-full",
        )}
      />
    </BaseScrollArea.Scrollbar>
  );
  return (
    <BaseScrollArea.Root
      className={cn("relative flex min-h-0 min-w-0 flex-col", className)}
      style={{ maxHeight }}
    >
      <BaseScrollArea.Viewport
        ref={mergeRefs(box, ref)}
        data-scroller=""
        tabIndex={-1}
        role={label ? "region" : undefined}
        aria-label={label}
        className={cn(
          "min-h-0 flex-1 overscroll-contain rounded-[inherit]",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
          fade && direction !== "both" && FADE[direction],
        )}
        style={
          direction === "vertical"
            ? { overflowX: "hidden" }
            : direction === "horizontal"
              ? { overflowY: "hidden" }
              : undefined
        }
      >
        <BaseScrollArea.Content
          className={contentClassName}
          style={direction === "vertical" ? { minWidth: 0 } : undefined}
        >
          {children}
        </BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {direction !== "horizontal" && bar("vertical")}
      {direction !== "vertical" && bar("horizontal")}
      {direction === "both" && <BaseScrollArea.Corner />}
    </BaseScrollArea.Root>
  );
}
