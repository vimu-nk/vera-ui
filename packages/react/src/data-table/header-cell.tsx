import { ArrowsDownUp, ArrowUp } from "@phosphor-icons/react";
import type { CSSProperties, PointerEvent, ReactElement } from "react";
import { Icon } from "../icon/icon";
import { InfoTip } from "../info-tip/info-tip";
import { cn } from "../lib/cn";
import { holdPointer } from "../lib/hold-pointer";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { ColumnMenu } from "./column-menu";
import type { AnyTable } from "./context";
import { isSortable } from "./filters";
import { alignOf, clampWidth, type Pin } from "./layout";
import type { DataTableColumn } from "./types";
import { sortWords, typeOf } from "./values";
import { dataTableWords } from "./words";

/** The line a pinned column casts over the part that scrolls under it. */
export const pinEdge = {
  start:
    "after:pointer-events-none after:absolute after:inset-y-0 after:-end-2 after:w-2 after:bg-linear-to-r after:from-black/10 after:to-transparent after:opacity-0 after:transition-opacity after:duration-fast-02 group-data-[start]/scroll:after:opacity-100 dark:after:from-black/40",
  end: "before:pointer-events-none before:absolute before:inset-y-0 before:-start-2 before:w-2 before:bg-linear-to-l before:from-black/10 before:to-transparent before:opacity-0 before:transition-opacity before:duration-fast-02 group-data-[end]/scroll:before:opacity-100 dark:before:from-black/40",
};

export const pinClass = (pin: Pin | undefined, header = false): string =>
  pin
    ? cn("sticky bg-inherit", header ? "z-3" : "z-1", pin.edge && pinEdge[pin.side])
    : header
      ? "relative"
      : "";

export interface HeaderCellProps {
  table: AnyTable;
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  column: DataTableColumn<any>;
  width: number;
  pin: Pin | undefined;
  /** False for simple tables: no menu, no resizing, no moving. */
  arrange: boolean;
  dragged: boolean;
  /** Two when other columns have a shared heading above them and this one has not. */
  tall: number;
  /** At the table's own edge, where a line would be one too many. */
  last: boolean;
  onDragStart: (event: PointerEvent, id: string) => void;
  justDragged: () => boolean;
  /** While the edge is dragged. Null when it ends. */
  onResize: (id: string, width: number | null) => void;
  onFit: (id: string) => void;
}

/** The heading above columns that belong together. */
export function HeaderGroupCell({
  label,
  span,
  pin,
}: {
  label: string;
  span: number;
  pin: Pin | undefined;
}): ReactElement {
  return (
    <th
      scope="colgroup"
      colSpan={span}
      style={pin?.style as CSSProperties}
      className={cn(
        "h-8 p-0 text-start type-label-01 font-medium text-table-header-text compact:h-7",
        pinClass(pin, true),
      )}
    >
      {/* A bracket over its columns: the line stops short of the next group's. */}
      <span className="mx-3 flex h-full items-end border-b border-table-resize pb-1">
        <span className="sticky start-3 truncate">{label}</span>
      </span>
    </th>
  );
}

export function HeaderCell({
  table,
  column,
  width,
  pin,
  arrange,
  dragged,
  last,
  tall,
  onDragStart,
  justDragged,
  onResize,
  onFit,
}: HeaderCellProps): ReactElement {
  const words = useWords("dataTable", dataTableWords);
  const { id, header } = column;
  const { sort } = table.view;
  const at = sort.findIndex((each) => each.id === id);
  const mine = sort[at];
  const align = alignOf(column);
  const sortable = isSortable(column);

  const press = (add: boolean) => {
    if (justDragged()) return;
    // First press sorts, the second turns it round, the third stops.
    const next = !mine ? "asc" : !mine.desc ? "desc" : null;
    table.sortBy(id, next, add);
    const ways = sortWords(typeOf(column), Boolean(column.options), table.settings);
    announce(
      next ? words.sortedBy(header, ways[next === "asc" ? 0 : 1]) : words.notSortedBy(header),
    );
  };

  const resize = (event: PointerEvent<HTMLSpanElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const handle = event.currentTarget;
    if (!holdPointer(handle, event.pointerId)) return;
    const from = event.clientX;
    const way = getComputedStyle(handle).direction === "rtl" ? -1 : 1;
    let last = width;
    const move = (e: globalThis.PointerEvent) => {
      last = clampWidth(column, width + (e.clientX - from) * way);
      onResize(id, last);
    };
    const stop = () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", stop);
      handle.removeEventListener("pointercancel", stop);
      onResize(id, null);
      if (last !== width) table.setView(({ widths }) => ({ widths: { ...widths, [id]: last } }));
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", stop);
    handle.addEventListener("pointercancel", stop);
  };

  const label = (
    <span className={cn("min-w-0 truncate", mine && "text-table-header-text-active")}>
      {header}
    </span>
  );
  return (
    <th
      scope="col"
      rowSpan={tall > 1 ? tall : undefined}
      data-reorder={id}
      data-column={id}
      aria-sort={mine ? (mine.desc ? "descending" : "ascending") : sortable ? "none" : undefined}
      style={pin?.style as CSSProperties}
      className={cn(
        "group/th h-10 border-b border-table-border p-0 text-start type-label-01 font-medium text-table-header-text compact:h-8",
        pinClass(pin, true),
      )}
    >
      <div
        className={cn(
          "flex h-full items-center gap-0.5 ps-3 pe-1.5",
          align === "end" && "flex-row-reverse ps-1.5 pe-3",
          align === "center" && "justify-center",
          dragged && "opacity-40",
        )}
      >
        {sortable ? (
          <button
            type="button"
            onPointerDown={(event) => arrange && onDragStart(event, id)}
            onClick={(event) => press(event.shiftKey)}
            className={cn(
              "group/sort relative -mx-1.5 flex h-7 min-w-0 cursor-pointer select-none items-center gap-1 rounded-control px-1.5",
              "transition-colors duration-fast-02 hover:bg-table-header-background-hover hover:text-table-header-text-active",
              "outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus compact:h-6",
              align === "end" && "flex-row-reverse",
            )}
          >
            {label}
            <span
              className={cn(
                "flex shrink-0 items-center text-table-sort-icon",
                // The (i) belongs to the words, so the arrow steps over it.
                column.help &&
                  (align === "end" ? "absolute end-full me-5" : "absolute start-full ms-5"),
                !mine &&
                  "opacity-0 transition-opacity duration-fast-02 group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60",
              )}
            >
              {mine ? (
                // One arrow that turns over, so the change of direction is seen.
                <span
                  className={cn(
                    "flex transition-[rotate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
                    mine.desc && "rotate-180",
                  )}
                >
                  <Icon icon={ArrowUp} size={14} weight="bold" />
                </span>
              ) : (
                <Icon icon={ArrowsDownUp} size={14} />
              )}
              {mine && sort.length > 1 && (
                <span className="type-legal-01 tabular-nums">
                  <span className="sr-only">{words.sortLevel(at + 1)}</span>
                  <span aria-hidden="true">{at + 1}</span>
                </span>
              )}
            </span>
          </button>
        ) : (
          <span
            onPointerDown={(event) => arrange && onDragStart(event, id)}
            className="flex min-w-0 select-none"
          >
            {label}
          </span>
        )}
        {column.help && (
          <InfoTip
            label={words.aboutColumn(header)}
            className={cn(sortable && (align === "end" ? "ms-5" : "me-5"))}
          >
            {column.help}
          </InfoTip>
        )}
        {arrange && (
          <>
            {align !== "center" && <span className="flex-1" />}
            <ColumnMenu column={id} width={width} onFit={() => onFit(id)} table={table} />
          </>
        )}
      </div>
      {arrange && (
        <span
          aria-hidden="true"
          onPointerDown={resize}
          onDoubleClick={() => onFit(id)}
          className={cn(
            "absolute inset-y-0 -end-1 z-1 w-2.5 cursor-col-resize touch-none",
            "after:absolute after:inset-y-2.5 after:end-1 after:w-px after:bg-table-resize after:transition-[background-color,width,inset] after:duration-fast-02",
            last && "after:opacity-0 hover:after:opacity-100 active:after:opacity-100",
            "hover:after:inset-y-0 hover:after:w-0.5 hover:after:bg-table-resize-active active:after:inset-y-0 active:after:w-0.5 active:after:bg-table-resize-active",
          )}
        />
      )}
    </th>
  );
}
