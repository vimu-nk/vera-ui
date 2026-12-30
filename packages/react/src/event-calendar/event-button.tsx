import type { CSSProperties, PointerEvent, ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { barLook } from "../schedule/bar";
import { describeItem } from "../schedule/clock";
import { justDragged } from "../schedule/drag";
import type { ScheduleItem } from "../schedule/items";
import type { Desk, Grab } from "./desk";

/** One event, wherever it stands: as a block, a bar or a line of text. */
export function EventButton<Item extends ScheduleItem>({
  item,
  desk,
  grab,
  plain,
  ends,
  style,
  className,
  children,
}: {
  item: Item;
  desk: Desk<Item>;
  grab?: Grab;
  /** Text with a line in its color, for things with a time in a month. */
  plain?: boolean;
  /** Which edges can be dragged, and how. */
  ends?: "down" | "across";
  style?: CSSProperties;
  className?: string;
  children: ReactNode;
}): ReactElement {
  const trace = desk.held?.item?.id === item.id;
  const movable = desk.canMove && !item.locked;
  const selected = desk.open === item.id;
  const edge = (event: PointerEvent, how: "start" | "end") => {
    event.stopPropagation();
    grab?.(event, how);
  };
  return (
    <button
      type="button"
      data-item={item.id}
      tabIndex={desk.tabStop === item.id ? 0 : -1}
      aria-describedby={desk.helpId}
      aria-haspopup="dialog"
      onPointerDown={movable && grab ? (event) => grab(event, "move") : undefined}
      onClick={() => !justDragged() && desk.onOpen(item.id)}
      onKeyDown={(event) => desk.onKey(event, item)}
      onKeyUp={(event) => event.key === " " && event.preventDefault()}
      onFocus={() => desk.onFocus(item.id)}
      onBlur={desk.onBlur}
      style={style}
      className={cn(
        "group/event block touch-manipulation select-none overflow-hidden p-0 text-start outline-none",
        "focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
        trace
          ? "rounded-event border border-event-trace border-dashed bg-transparent"
          : cn(
              plain
                ? "rounded-event border border-transparent text-schedule-title hover:bg-schedule-background-hover"
                : cn(
                    barLook(item),
                    // On a calendar the soft color is enough. An edge would make a box of it.
                    "border-transparent transition-shadow duration-fast-02 hover:shadow-raised",
                  ),
              movable ? "cursor-grab" : "cursor-pointer",
              selected && "ring-2 ring-event-ring",
            ),
        className,
      )}
      {...(trace || selected
        ? {}
        : hint([item.title, item.note, desk.clock.when(item)].filter(Boolean).join("\n")))}
    >
      <span className="sr-only">{describeItem(item, desk.clock)}</span>
      {!trace && children}
      {!trace &&
        movable &&
        ends &&
        (["start", "end"] as const).map((how) => (
          <span
            key={how}
            aria-hidden
            onPointerDown={(event) => edge(event, how)}
            className={cn(
              "absolute flex items-center justify-center opacity-0 transition-opacity duration-fast-02 group-hover/event:opacity-100",
              ends === "down"
                ? cn("inset-x-0 h-1.5 cursor-ns-resize", how === "start" ? "top-0" : "bottom-0")
                : cn("inset-y-0 w-2 cursor-ew-resize", how === "start" ? "left-0" : "right-0"),
            )}
          >
            <span
              className={cn(
                "rounded-full bg-current opacity-60",
                ends === "down" ? "h-0.5 w-4" : "h-3 w-0.5",
              )}
            />
          </span>
        ))}
    </button>
  );
}
