import { type KeyboardEvent, type ReactElement, type ReactNode, useRef } from "react";
import { cn } from "../lib/cn";
import { useFlip } from "../lib/flip";
import { Marker } from "../lib/marker";
import { MoveHandle } from "../lib/move-handle";
import { stepAside, useReorder } from "../lib/reorder";
import { scrollParent } from "../lib/scroll-parent";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import type { ItemListItem } from "./item-list";
import { ItemContent, itemCover, itemRow, moveBetweenRows } from "./item-row";
import { reorderListWords } from "./words";

export interface ReorderListItem
  extends Pick<ItemListItem, "id" | "title" | "description" | "icon" | "start" | "end"> {
  /** The title in plain words, for the handle and for screen readers. Needed when `title` isn't text. */
  name?: string;
}

export interface ReorderListProps {
  /** The rows, in their order. */
  items: readonly ReorderListItem[];
  /** Names the list for screen readers: "Lessons". */
  label: string;
  /** Called with the `id` of every row in the new order, as soon as one has moved. */
  onReorder: (ids: string[]) => void;
  /** The `id` of the row that is open, for a list beside the details it opens. */
  selected?: string | null;
  /** Called with the `id` of the row people press. Leave it out for rows that open nothing. */
  onSelectedChange?: (id: string) => void;
  /**
   * Counts the rows. The number turns into the grip when people point at the row. On touch screens
   * both show.
   */
  numbered?: boolean;
  /** Lines between rows. @default true */
  divided?: boolean;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  className?: string;
}

/**
 * An Item List that people put in order: lessons, stops, steps, favorites. They drag a row by its
 * grip, press the grip for a menu with every way to move it, or hold Alt and press Up or Down.
 */
export function ReorderList({
  items,
  label,
  onReorder,
  selected,
  onSelectedChange,
  numbered = false,
  divided = true,
  empty,
  className,
}: ReorderListProps): ReactElement {
  const words = useWords("reorderList", reorderListWords);
  const list = useRef<HTMLOListElement>(null);
  const flip = useFlip(list);
  const ids = items.map((item) => item.id);
  const nameOf = (index: number) => {
    const item = items[index];
    return item?.name ?? (typeof item?.title === "string" ? item.title : words.row(index + 1));
  };

  const move = (id: string, to: number, dragged = false) => {
    const from = ids.indexOf(id);
    if (from < 0 || to < 0 || to >= ids.length || to === from) return;
    const next = ids.filter((each) => each !== id);
    next.splice(to, 0, id);
    // The rows already stepped aside while people dragged.
    if (dragged) flip();
    onReorder(next);
    announce(words.wasMoved(nameOf(from), to + 1, ids.length));
  };
  const { dragging, start, justDragged } = useReorder({
    axis: "y",
    container: list,
    ids: () => ids,
    onMove: (id, to) => move(id, to, true),
    scroller: () => scrollParent(list.current),
  });

  const onKeyDown = (event: KeyboardEvent<HTMLOListElement>) => {
    if (!event.altKey) return moveBetweenRows(list.current, event);
    const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    const id = (event.target as HTMLElement).closest<HTMLElement>("[data-reorder]")?.dataset
      .reorder;
    if (!by || id === undefined) return;
    event.preventDefault();
    move(id, ids.indexOf(id) + by);
  };

  if (items.length === 0 && empty) return <div className={className}>{empty}</div>;

  return (
    <ol
      ref={list}
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn("relative m-0 flex min-w-0 list-none flex-col p-0", className)}
    >
      {/* It would stay behind while its row is dragged. */}
      {onSelectedChange && !dragging && (
        <Marker
          as="li"
          axis="y"
          watch={`${selected} ${ids.indexOf(selected ?? "")}`}
          inset={8}
          className="left-0 z-1 rounded-full bg-item-marker"
        />
      )}
      {items.map((item, index) => {
        const chosen = Boolean(onSelectedChange) && item.id === selected;
        const mine = dragging?.id === item.id;
        return (
          <li
            key={item.id}
            data-reorder={item.id}
            data-flip={item.id}
            data-nav-current={chosen || undefined}
            data-selected={chosen || undefined}
            style={stepAside(list.current, dragging, item.id, index)}
            className={cn(
              itemRow(divided, Boolean(onSelectedChange) && !dragging),
              "group/move gap-2 ps-2",
              mine &&
                "z-1 bg-item-background-dragged shadow-dragged data-[selected]:bg-item-background-dragged",
              dragging &&
                !mine &&
                "transition-[translate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
            )}
          >
            <MoveHandle
              // The number is on the button, so its name has it too.
              name={numbered ? words.numbered(index + 1, nameOf(index)) : nameOf(index)}
              at={index}
              last={items.length - 1}
              onMove={(to) => move(item.id, to)}
              onDragStart={(event) => start(event, item.id)}
              justDragged={justDragged}
              className="z-1 text-item-description"
            >
              {numbered && index + 1}
            </MoveHandle>
            {/* On touch screens the grip always shows, so the number stands beside it. */}
            {numbered && (
              <span
                aria-hidden="true"
                className="hidden type-body-compact-01 text-item-description tabular-nums pointer-coarse:inline"
              >
                {index + 1}
              </span>
            )}
            <ItemContent item={item}>
              {onSelectedChange ? (
                <button
                  type="button"
                  data-item-row=""
                  aria-current={chosen || undefined}
                  onClick={() => onSelectedChange(item.id)}
                  className={cn(itemCover, "cursor-pointer")}
                >
                  <span className="block truncate">{item.title}</span>
                </button>
              ) : (
                <span className="truncate">{item.title}</span>
              )}
            </ItemContent>
          </li>
        );
      })}
    </ol>
  );
}
