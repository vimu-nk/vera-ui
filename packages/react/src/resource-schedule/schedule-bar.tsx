import {
  type KeyboardEvent,
  memo,
  type PointerEvent,
  type ReactElement,
  type RefObject,
  useLayoutEffect,
  useRef,
} from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { prefersReducedMotion } from "../lib/motion";
import { smooth } from "../lib/overlay";
import { BarWords, barLook } from "../schedule/bar";
import { type Clock, describeItem } from "../schedule/clock";
import { type ScheduleItem, type Span, spanOf } from "../schedule/items";
import { MINUTE, type TimeScale } from "../schedule/time-scale";

export interface BarActions<Item> {
  down: (event: PointerEvent, item: Item, how: "move" | "start" | "end") => void;
  key: (event: KeyboardEvent, item: Item) => void;
  click: (item: Item) => void;
  focus: (item: Item) => void;
  blur: () => void;
}

interface ScheduleBarProps<Item extends ScheduleItem> {
  item: Item;
  span: Span;
  /** Where it goes while something else pushes it. */
  moved?: Span;
  y: number;
  height: number;
  scale: TimeScale;
  clock: Clock;
  inset: number;
  /** The name of its row. */
  row: string;
  clashes?: readonly Item[];
  /** It is in the hand, so only its outline stays here. */
  trace: boolean;
  selected: boolean;
  tabStop: boolean;
  movable: boolean;
  helpId: string;
  /** The one that was just put down, which is already in its place. */
  still: RefObject<string | null>;
  on: BarActions<Item>;
}

function Bar<Item extends ScheduleItem>({
  item,
  span,
  moved,
  y,
  height,
  scale,
  clock,
  inset,
  row,
  clashes = [],
  trace,
  selected,
  tabStop,
  movable,
  helpId,
  still,
  on,
}: ScheduleBarProps<Item>): ReactElement {
  const at = moved ?? span;
  const x = scale.x(at.from);
  const width = Math.max(6, scale.x(at.to) - x - 1);
  const el = useRef<HTMLLIElement>(null);
  const was = useRef({ x, y });
  // It glides when something pushes it, when the server moves it, and back when saving fails.
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { x, y };
    if (before.x === x && before.y === y) return;
    if (still.current === item.id || prefersReducedMotion(el.current)) return;
    el.current?.animate?.(
      [{ translate: `${before.x - x}px ${before.y - y}px` }, { translate: "0 0" }],
      { duration: smooth.ms, easing: smooth.easing },
    );
  }, [x, y, item.id, still]);

  const planned = item.planned && spanOf(item.planned, clock.timeZone);
  const away = planned && (planned.from !== span.from || planned.to !== span.to);
  const plannedX = planned ? scale.x(planned.from) : 0;
  const before = (item.travel?.before ?? 0) * MINUTE;
  const after = (item.travel?.after ?? 0) * MINUTE;
  const start = scale.x(at.from - before);
  const end = scale.x(at.to + after);
  const words = [
    describeItem(item, clock),
    row,
    clashes.length > 0 ? `overlaps ${clashes.map((each) => each.title).join(" and ")}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <li
      ref={el}
      className="absolute z-[1] hover:z-[2] focus-within:z-[3]"
      // Placed with left and top: words that stop at the edge while scrolling ignore a translate.
      style={{ left: x, top: y, width, height }}
    >
      {away && scale.shows(planned.from, planned.to) && (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-y-0.5 -z-10 rounded-event border border-event-trace"
          style={{ left: plannedX - x, width: Math.max(6, scale.x(planned.to) - plannedX) }}
        />
      )}
      {!trace && before > 0 && <Travel left={start - x} width={x - start} from="left" />}
      {!trace && after > 0 && <Travel left={width} width={end - x - width} from="right" />}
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
                barLook(item),
                "transition-shadow duration-fast-02 hover:shadow-raised",
                movable ? "cursor-grab" : "cursor-pointer",
                clashes.length > 0 && "ring-1 ring-schedule-clash",
                selected && "ring-2 ring-event-ring",
              ),
        )}
        {...(trace || selected
          ? {}
          : hint([item.title, item.note, clock.when(item)].filter(Boolean).join("\n")))}
      >
        <span className="sr-only">{words}</span>
        {!trace && (
          <BarWords
            item={item}
            span={at}
            clock={clock}
            width={width}
            tall={height >= 32}
            inset={inset}
            problem={clashes.length > 0}
          />
        )}
        {movable && !trace && width > 28 && (
          <>
            <Edge side="start" onDown={(event) => on.down(event, item, "start")} />
            <Edge side="end" onDown={(event) => on.down(event, item, "end")} />
          </>
        )}
      </button>
    </li>
  );
}

/** Schedules with hundreds of bars stay quick, because only the ones that change are drawn. */
export const ScheduleBar = memo(Bar) as typeof Bar;

/** The end of a bar, which people drag to make it longer or shorter. */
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

/** Time on the road: a thin line with a stop at its far end. */
function Travel({
  left,
  width,
  from,
}: {
  left: number;
  width: number;
  from: "left" | "right";
}): ReactElement | null {
  if (width < 2) return null;
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 flex items-center"
      style={{ left, width }}
    >
      <span className="h-0.5 w-full bg-schedule-travel" />
      <span
        className={cn(
          "absolute h-2.5 w-0.5 bg-schedule-travel",
          from === "left" ? "left-0" : "right-0",
        )}
      />
    </span>
  );
}
