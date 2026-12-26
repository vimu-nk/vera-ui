import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useCallback,
  useId,
  useState,
} from "react";
import { cn } from "../lib/cn";
import { scrollFocus } from "../lib/scroll-focus";
import { Splitter } from "../lib/splitter";
import { useStored } from "../lib/stored";
import { useWords } from "../lib/use-words";
import { resizablePanelsWords } from "./words";

export interface ResizablePanelsProps {
  /** The first area: on the left, or on top. */
  start: ReactNode;
  /** The second area. */
  end: ReactNode;
  /** Side by side, or one above the other. @default "horizontal" */
  direction?: "horizontal" | "vertical";
  /** Which area keeps its size when the window changes. The other takes the rest. @default "start" */
  sized?: "start" | "end";
  /** Its size to begin with: pixels, or a share such as "40%". @default "50%" */
  defaultSize?: number | `${number}%`;
  /** The least room for each area, in pixels. @default 200 */
  minStart?: number;
  /** The least room for the second area, in pixels. @default 200 */
  minEnd?: number;
  /** Lets people fold the sized area away: drag it shut, or press Enter on the line. */
  collapsible?: boolean;
  /** Names the area people resize, in Title Case: "Preview". */
  label: string;
  /** Remembers the size under this key in local storage. */
  storageKey?: string;
  className?: string;
}

type Size = { px?: number; folded?: boolean } | null;

/**
 * Two areas with a line between them that people drag to share the room. Double-click the line,
 * or press Home on it, to put it back. Side by side they stack when there is no room for both.
 * Place one inside another for three areas.
 */
export function ResizablePanels({
  start,
  end,
  direction = "horizontal",
  sized = "start",
  defaultSize = "50%",
  minStart = 200,
  minEnd = 200,
  collapsible = false,
  label,
  storageKey,
  className,
}: ResizablePanelsProps): ReactElement {
  const words = useWords("resizablePanels", resizablePanelsWords);
  const id = useId();
  const across = direction === "horizontal";
  const [room, setRoom] = useState(0);
  const [saved, save] = useStored<Size>(storageKey, null);
  const [live, setLive] = useState<Size>(null);

  const attach = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return;
      const read = () => setRoom(across ? el.clientWidth : el.clientHeight);
      read();
      const observer = new ResizeObserver(read);
      observer.observe(el);
      return () => observer.disconnect();
    },
    [across],
  );

  const [minOwn, minOther] = sized === "start" ? [minStart, minEnd] : [minEnd, minStart];
  const max = Math.max(minOwn, room - minOther - 1);
  const fallback =
    typeof defaultSize === "number" ? defaultSize : (Number.parseFloat(defaultSize) / 100) * room;
  const now = live ?? saved;
  const folded = Boolean(now?.folded);
  const size = Math.min(Math.max(now?.px ?? fallback, minOwn), max);
  // No room for both side by side: one above the other, each as tall as it needs.
  const stacked = across && room > 0 && room < minStart + minEnd;

  const next = (px: number, asked: number): Size =>
    collapsible && asked < minOwn / 2 ? { px: now?.px, folded: true } : { px };

  const own = (content: ReactNode) => (
    <div
      id={id}
      ref={scrollFocus}
      inert={folded && !stacked}
      className={cn(
        "min-h-0 min-w-0",
        !stacked && "shrink-0 overflow-auto",
        // Folding glides; dragging follows the hand.
        !live &&
          "transition-[flex-basis] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
      )}
      style={
        stacked
          ? undefined
          : ({
              flexBasis: folded
                ? 0
                : room
                  ? size
                  : typeof defaultSize === "number"
                    ? size
                    : defaultSize,
            } as CSSProperties)
      }
    >
      {content}
    </div>
  );
  const other = (content: ReactNode) => (
    <div ref={scrollFocus} className={cn("min-h-0 min-w-0", !stacked && "flex-1 overflow-auto")}>
      {content}
    </div>
  );

  return (
    <div
      ref={attach}
      data-stacked={stacked || undefined}
      className={cn(
        "flex min-h-0 min-w-0",
        across && !stacked ? "flex-row" : "flex-col",
        className,
        // Each is as tall as it needs then, whatever height the pair was given.
        stacked && "h-auto max-h-none gap-4",
      )}
    >
      {sized === "start" ? own(start) : other(start)}
      {!stacked && (
        <Splitter
          label={words.resize(label)}
          controls={id}
          axis={across ? "x" : "y"}
          after={sized === "end"}
          size={folded ? 0 : size}
          min={collapsible && folded ? 0 : minOwn}
          max={max}
          onResize={(px, asked) => setLive(next(px, asked))}
          onDone={(px, asked) => {
            setLive(null);
            save(next(px, asked));
          }}
          onReset={() => save(null)}
          onToggle={collapsible ? () => save({ px: now?.px, folded: !folded }) : undefined}
        />
      )}
      {sized === "start" ? other(end) : own(end)}
    </div>
  );
}
