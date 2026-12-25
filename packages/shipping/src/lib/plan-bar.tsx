import { cn, hint, PlaceProblem, prefersReducedMotion, smooth } from "@vera-ui/react/kit";
import {
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";
import type { HandActions, SpotVerdict } from "./hand";

export interface PlanBarProps<Item extends { id: string }> {
  item: Item;
  x: number;
  y: number;
  width: number;
  height: number;
  /** All of it in words, for screen readers. */
  words: string;
  /** What shows on hover. */
  tip: string;
  /** Colors, borders and corners. */
  look: string;
  /** It is in the hand, so only its outline stays here. */
  trace: boolean;
  selected: boolean;
  problem: boolean;
  tabStop: boolean;
  /** Which ends can be dragged. */
  grips: { start: boolean; end: boolean };
  movable: boolean;
  helpId: string;
  still: RefObject<string | null>;
  on: HandActions<Item>;
  /** Behind the bar, such as the outline of the plan. */
  behind?: ReactNode;
  children?: ReactNode;
}

/** One block on a plan. It glides when someone else moves it, and back when saving fails. */
export function PlanBar<Item extends { id: string }>({
  item,
  x,
  y,
  width,
  height,
  words,
  tip,
  look,
  trace,
  selected,
  problem,
  tabStop,
  grips,
  movable,
  helpId,
  still,
  on,
  behind,
  children,
}: PlanBarProps<Item>): ReactElement {
  const el = useRef<HTMLLIElement>(null);
  const was = useRef({ x, y });
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { x, y };
    if (before.x === x && before.y === y) return;
    if (still.current === item.id) {
      still.current = null;
      return;
    }
    if (prefersReducedMotion(el.current)) return;
    el.current?.animate?.(
      [{ translate: `${before.x - x}px ${before.y - y}px` }, { translate: "0 0" }],
      { duration: smooth.ms, easing: smooth.easing },
    );
  }, [x, y, item.id, still]);
  return (
    <li
      ref={el}
      className="absolute z-[1] focus-within:z-[3] hover:z-[2]"
      // Placed with left and top: words that stop at the edge while scrolling ignore a translate.
      style={{ left: x, top: y, width, height }}
    >
      {behind}
      <button
        type="button"
        data-item={item.id}
        tabIndex={tabStop ? 0 : -1}
        aria-describedby={helpId}
        aria-haspopup="dialog"
        onPointerDown={(event) => on.down(event, item, "move")}
        onKeyDown={(event) => on.key(event, item)}
        // Space picks it up, so letting go of it must not press the button.
        onKeyUp={(event) => event.key === " " && event.preventDefault()}
        onClick={() => on.click(item)}
        onFocus={() => on.focus(item)}
        onBlur={on.blur}
        className={cn(
          "group/bar relative block size-full touch-manipulation select-none p-0 outline-none",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
          trace
            ? "rounded-event border border-event-trace border-dashed bg-transparent"
            : cn(
                look,
                "transition-shadow duration-fast-02 hover:shadow-raised",
                movable ? "cursor-grab" : "cursor-pointer",
                problem && "ring-1 ring-schedule-clash",
                selected && "ring-2 ring-event-ring",
              ),
        )}
        {...(trace || selected ? {} : hint(tip))}
      >
        <span className="sr-only">{words}</span>
        {!trace && children}
        {!trace && width > 28 && (
          <>
            {grips.start && <Edge side="start" onDown={(event) => on.down(event, item, "start")} />}
            {grips.end && <Edge side="end" onDown={(event) => on.down(event, item, "end")} />}
          </>
        )}
      </button>
    </li>
  );
}

function Edge({
  side,
  onDown,
}: {
  side: "start" | "end";
  onDown: (event: PointerEvent) => void;
}): ReactElement {
  return (
    <span
      aria-hidden
      onPointerDown={onDown}
      className={cn(
        "absolute inset-y-0 flex w-2 cursor-ew-resize items-center justify-center opacity-0 transition-opacity duration-fast-02 group-hover/bar:opacity-100",
        side === "start" ? "left-0" : "right-0",
      )}
    >
      <span className="h-3 w-0.5 rounded-full bg-current opacity-60" />
    </span>
  );
}

/** What is in the hand: on the spot it would get, with what is wrong with it beside it. */
export function PlanGhost({
  x,
  y,
  width,
  height,
  edge,
  look,
  verdict,
  above,
  children,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  /** The width of the plan. */
  edge: number;
  look: string;
  verdict: SpotVerdict;
  /** Puts the words over it, when there is no room under it. */
  above: boolean;
  children?: ReactNode;
}): ReactElement {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-20 transition-[translate] duration-fast-01 ease-out reduced-motion:transition-none"
      style={{ translate: `${x}px ${y}px` }}
    >
      <div
        className={cn(
          look,
          "overflow-hidden shadow-dragged ring-2 ring-event-ring",
          verdict.blocked && "opacity-60 ring-schedule-clash",
        )}
        style={{ width, height }}
      >
        {children}
      </div>
      {verdict.words.length > 0 && (
        <span
          className={cn(
            "absolute z-10 flex w-max max-w-80 flex-col gap-1",
            above ? "bottom-full mb-1" : "top-full mt-1",
            x > edge - 320 ? "right-0 items-end" : "left-0 items-start",
          )}
        >
          {verdict.words.map((each) => (
            <PlaceProblem
              key={each}
              words={[each]}
              blocked={verdict.blocked}
              className="shadow-overlay"
            />
          ))}
        </span>
      )}
    </div>
  );
}
