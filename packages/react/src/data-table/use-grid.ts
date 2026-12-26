import {
  type ClipboardEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { writeCount } from "../lib/count";
import { wordsFor } from "../lib/words";
import { announce } from "../live-announcer/live-announcer";
import type { CellEdit } from "./cell-editing";
import type { AfterEdit } from "./cell-editor";
import { cellText, readCells } from "./clipboard";
import type { AnyTable } from "./context";
import type { GridDriver } from "./data-table";
import { canEdit, editorOf } from "./edit-values";
import { copyCells } from "./export";
import { cellValue } from "./values";
import { dataGridWords, dataTableWords } from "./words";

/** A cell, by its row and column. A column can also be the checkbox or the actions of a row. */
interface Place {
  row: string;
  column: string;
}
/** Rows and columns by number, both ends included. */
interface Box {
  top: number;
  bottom: number;
  start: number;
  end: number;
}

const CONTROL = "a,button,input,[role=checkbox],[role=switch]";
const TYPING = "input:not([type=checkbox]):not([type=radio]),textarea,select";
/** How near the edge the table starts to scroll while people drag, and how far each time. */
const EDGE = 28;
const STEP = 12;

const keyOf = (cell: Element | null | undefined): string =>
  cell instanceof HTMLElement ? (cell.dataset.column ?? cell.dataset.control ?? "") : "";
export interface GridCommands {
  driver: GridDriver;
  /** What the right-click menu can offer for the chosen cells. */
  chosen: () => { cells: number; rows: number; editable: boolean };
  copy: () => void;
  fillDown: () => void;
  clear: () => void;
}

/**
 * The keyboard, mouse and clipboard of a spreadsheet, on top of a Data Table. Which cells are
 * chosen lives on the page and not in React, so moving around ten thousand rows draws nothing.
 */
export function useGrid(table: AnyTable): GridCommands {
  const latest = useRef(table);
  latest.current = table;

  // Where every row and column is now.
  const rows = useMemo(() => {
    const ids = table.lines.flatMap((line) => (line.kind === "row" ? [line.id] : []));
    return { ids, at: new Map(ids.map((id, i) => [id, i])) };
  }, [table.lines]);
  const columns = useMemo(
    () => table.visibleColumns.map((column) => column.id),
    [table.visibleColumns],
  );
  const map = useRef({ rows, columns });
  map.current = { rows, columns };

  const [grid] = useState(() => {
    const say = () => wordsFor("dataGrid", dataGridWords, latest.current.settings);
    /** A count as a number, and as people read it. */
    const both = (count: number): [number, string] => [
      count,
      writeCount(count, latest.current.settings.locale),
    ];
    let wrapper: HTMLElement | null = null;
    /** The cell with focus, and the other corner of the chosen range. */
    let active: Place | null = null;
    let head: Place | null = null;
    /** Nothing is marked until people come to the grid. */
    let used = false;
    /** Focus goes to the active cell as soon as it is drawn. */
    let wanted = false;
    /** Rows that dragging the corner would fill. */
    let filling: Box | null = null;
    let telling: ReturnType<typeof setTimeout> | undefined;
    const scrollTo: GridDriver["scrollTo"] = { current: null };

    const rowAt = (id: string) => map.current.rows.at.get(id) ?? -1;
    const columnAt = (id: string) => map.current.columns.indexOf(id);
    const cellOf = (place: Place | null): HTMLTableCellElement | null => {
      if (!place) return null;
      const row = wrapper?.querySelector<HTMLTableRowElement>(
        `tbody tr[data-row="${CSS.escape(place.row)}"]`,
      );
      return [...(row?.cells ?? [])].find((cell) => keyOf(cell) === place.column) ?? null;
    };
    /** Every cell people can stop at, the checkbox and the actions included. */
    const stops = (): string[] => {
      const row = wrapper?.querySelector<HTMLTableRowElement>("tbody tr[data-row]");
      return row ? [...row.cells].map(keyOf).filter(Boolean) : map.current.columns;
    };

    /** The chosen cells. One cell is a range of one. */
    const box = (): Box | null => {
      if (!active) return null;
      const other = head ?? active;
      const [a, b] = [rowAt(active.row), rowAt(other.row)];
      const [c, d] = [columnAt(active.column), columnAt(other.column)];
      if (Math.min(a, b, c, d) < 0) return null;
      return {
        top: Math.min(a, b),
        bottom: Math.max(a, b),
        start: Math.min(c, d),
        end: Math.max(c, d),
      };
    };
    const single = (range: Box) => range.top === range.bottom && range.start === range.end;

    const draw = () => {
      if (!wrapper) return;
      const { columns: order } = map.current;
      if (!active || rowAt(active.row) < 0 || !stops().includes(active.column)) {
        // The row or column has gone, for example after a filter: start from the first cell.
        const first = map.current.rows.ids[0];
        const lost = used && wrapper.contains(document.activeElement);
        active = first && order[0] ? { row: first, column: order[0] } : null;
        head = null;
        if (!lost) used = false;
      } else if (head && (rowAt(head.row) < 0 || columnAt(head.column) < 0)) head = null;

      const range = filling ?? box();
      const many = range !== null && !single(range);
      for (const row of wrapper.querySelectorAll<HTMLTableRowElement>("tbody tr[data-row]")) {
        const at = rowAt(row.dataset.row ?? "");
        const inRow = range !== null && used && at >= range.top && at <= range.bottom;
        const isActive = row.dataset.row === active?.row;
        for (const cell of row.cells) {
          const key = keyOf(cell);
          const column = columnAt(key);
          const chosen = inRow && many && column >= range.start && column <= range.end;
          const here = isActive && key === active?.column;
          cell.toggleAttribute("data-range", chosen);
          cell.toggleAttribute("data-range-top", chosen && at === range.top);
          cell.toggleAttribute("data-range-bottom", chosen && at === range.bottom);
          cell.toggleAttribute("data-range-start", chosen && column === range.start);
          cell.toggleAttribute("data-range-end", chosen && column === range.end);
          cell.toggleAttribute("data-active", here && used);
          cell.toggleAttribute(
            "data-handle",
            inRow &&
              at === range.bottom &&
              column === range.end &&
              Boolean(latest.current.options.editing),
          );
          if (column >= 0) cell.setAttribute("aria-selected", String(chosen || (here && used)));
          // One stop for Tab in the whole grid. Arrow keys do the rest.
          if (here) cell.tabIndex = 0;
          else if (cell.hasAttribute("tabindex")) cell.tabIndex = -1;
          for (const control of cell.querySelectorAll<HTMLElement>(CONTROL))
            if (!control.matches(TYPING)) control.tabIndex = -1;
        }
      }
      if (wanted) {
        const cell = cellOf(active);
        if (cell) focus(cell);
      }
    };

    const focus = (cell: HTMLTableCellElement) => {
      wanted = false;
      cell.scrollIntoView({ block: "nearest", inline: "nearest" });
      // A cell that only holds a control hands its focus on.
      const control = cell.dataset.control ? cell.querySelector<HTMLElement>(CONTROL) : null;
      (control ?? cell).focus({ preventScroll: true });
    };
    const show = (place: Place) => {
      const cell = cellOf(place);
      if (cell) cell.scrollIntoView({ block: "nearest", inline: "nearest" });
      else scrollTo.current?.(rowAt(place.row));
    };

    const tell = () => {
      clearTimeout(telling);
      telling = setTimeout(() => {
        const range = box();
        if (range && !single(range))
          announce(
            say().chosen(
              ...both(range.bottom - range.top + 1),
              ...both(range.end - range.start + 1),
            ),
          );
      }, 400);
    };

    const go = (place: Place) => {
      active = place;
      head = null;
      used = true;
      wanted = true;
      const cell = cellOf(place);
      if (!cell) scrollTo.current?.(rowAt(place.row));
      draw();
    };
    const stretch = (place: Place) => {
      if (!active || columnAt(active.column) < 0) return go(place);
      head = place;
      used = true;
      draw();
      show(place);
      tell();
    };

    const within = (value: number, last: number) => Math.max(0, Math.min(last, value));
    /** The place some rows and stops away from another one. */
    const from = (place: Place, down: number, along: number, dataOnly: boolean): Place => {
      const { ids } = map.current.rows;
      const across = dataOnly ? map.current.columns : stops();
      return {
        row: ids[within(rowAt(place.row) + down, ids.length - 1)] ?? place.row,
        column:
          across[within(across.indexOf(place.column) + along, across.length - 1)] ?? place.column,
      };
    };

    const dataOf = (place: Place) => {
      const now = latest.current;
      const row = now.rowById(place.row);
      const column = now.column(place.column);
      return row && column ? { row, column, now: now.current(row) } : null;
    };
    const editable = (place: Place) => {
      const data = dataOf(place);
      return Boolean(latest.current.options.editing && data && canEdit(data.column, data.row));
    };

    /** Every cell in a range, with its place inside the range. */
    const each = (range: Box) => {
      const { rows: list, columns: order } = map.current;
      const cells: { place: Place; down: number; along: number }[] = [];
      for (let y = range.top; y <= range.bottom; y++)
        for (let x = range.start; x <= range.end; x++) {
          const [row, column] = [list.ids[y], order[x]];
          if (row && column)
            cells.push({ place: { row, column }, down: y - range.top, along: x - range.start });
        }
      return cells;
    };
    const textIn = (range: Box): string[][] => {
      const now = latest.current;
      const lines: string[][] = [];
      for (const { place, down } of each(range)) {
        const data = dataOf(place);
        const line = lines[down] ?? [];
        lines[down] = line;
        line.push(data ? cellText(data.column, data.now, now.settings) : "");
      }
      return lines;
    };
    const change = (cells: readonly CellEdit[]) => latest.current.options.editing?.change(cells);

    const clear = () => {
      const range = box();
      if (!range) return;
      const cells = each(range).flatMap(({ place }): CellEdit[] => {
        if (!editable(place)) return [];
        const column = latest.current.column(place.column);
        const at = { id: place.row, column: place.column };
        const kind = column && editorOf(column);
        return [
          kind === "switch"
            ? { ...at, value: false }
            : kind === "custom"
              ? { ...at, value: null }
              : { ...at, text: "" },
        ];
      });
      if (cells.length === 0) return announce(say().cellsLocked);
      change(cells);
      announce(say().cleared(...both(cells.length)));
    };

    /** Repeats the cells of one range over another. */
    const repeat = (source: Box, target: Box) => {
      const [height, width] = [source.bottom - source.top + 1, source.end - source.start + 1];
      const { rows: list, columns: order } = map.current;
      const cells = each(target).flatMap(({ place }): CellEdit[] => {
        const [y, x] = [rowAt(place.row), columnAt(place.column)];
        if (y >= source.top && y <= source.bottom) return [];
        const row = list.ids[source.top + ((((y - source.top) % height) + height) % height)];
        const column = order[source.start + ((((x - source.start) % width) + width) % width)];
        const data = row && column ? dataOf({ row, column }) : null;
        if (!data || !editable(place)) return [];
        return [
          {
            id: place.row,
            column: place.column,
            value: cellValue(data.column, data.now),
          },
        ];
      });
      if (cells.length === 0) return;
      change(cells);
      announce(say().filled(...both(cells.length)));
    };
    const fillDown = () => {
      const range = box();
      if (!range) return;
      // One row takes the value above it, as in a spreadsheet.
      if (range.top === range.bottom) {
        if (range.top > 0) repeat({ ...range, top: range.top - 1, bottom: range.top - 1 }, range);
      } else repeat({ ...range, bottom: range.top }, range);
    };

    const paste = (text: string) => {
      const range = box();
      if (!range || !text || !latest.current.options.editing) return;
      const cells = readCells(text);
      const [height, width] = [cells.length, Math.max(...cells.map((line) => line.length))];
      const [tall, wide] = [range.bottom - range.top + 1, range.end - range.start + 1];
      // A small piece fills a bigger range when it fits a whole number of times.
      const fits = tall % height === 0 && wide % width === 0;
      const target: Box = {
        ...range,
        bottom: fits ? range.bottom : range.top + height - 1,
        end: fits ? range.end : range.start + width - 1,
      };
      const [lastRow, lastColumn] = [
        map.current.rows.ids.length - 1,
        map.current.columns.length - 1,
      ];
      const inside: Box = {
        ...target,
        bottom: Math.min(target.bottom, lastRow),
        end: Math.min(target.end, lastColumn),
      };
      let left =
        (target.bottom - target.top + 1) * (target.end - target.start + 1) -
        (inside.bottom - inside.top + 1) * (inside.end - inside.start + 1);
      const edits = each(inside).flatMap(({ place, down, along }): CellEdit[] => {
        const value = cells[down % height]?.[along % width];
        if (value === undefined) return [];
        if (!editable(place)) {
          left += 1;
          return [];
        }
        return [{ id: place.row, column: place.column, text: value }];
      });
      change(edits);
      const { ids } = map.current.rows;
      const [first, last] = [ids[inside.top], ids[inside.bottom]];
      const [c, d] = [map.current.columns[inside.start], map.current.columns[inside.end]];
      if (first && last && c && d) {
        active = { row: first, column: c };
        head = { row: last, column: d };
        draw();
      }
      announce(
        [
          say().pasted(...both(edits.length)),
          ...(left > 0 ? [say().leftOut(...both(left))] : []),
        ].join(" "),
      );
    };

    const edit = (place: Place, text?: string): boolean => {
      const data = dataOf(place);
      if (!data || !editable(place)) return false;
      if (editorOf(data.column) === "switch") {
        change([{ id: place.row, column: place.column, value: !cellValue(data.column, data.now) }]);
        return true;
      }
      head = null;
      draw();
      latest.current.options.editing?.open(place.row, place.column, text);
      return true;
    };

    const afterEdit = (then: AfterEdit) => {
      if (!active) return;
      if (then === "stay") {
        // People may have gone somewhere else on the page, and that is where focus belongs.
        requestAnimationFrame(() => {
          const now = document.activeElement;
          if (now && now !== document.body && !now.closest("[data-cell-panel]")) return;
          wanted = true;
          draw();
        });
        return;
      }
      if (then === "down" || then === "up")
        return go(from(active, then === "down" ? 1 : -1, 0, true));
      // Tab goes to the next cell that can be changed, and on to the next row.
      const { rows: list, columns: order } = map.current;
      const step = then === "next" ? 1 : -1;
      const total = list.ids.length * order.length;
      let at = rowAt(active.row) * order.length + columnAt(active.column);
      for (let tries = 0; tries < order.length * 2; tries++) {
        at += step;
        if (at < 0 || at >= total) break;
        const row = list.ids[Math.floor(at / order.length)];
        const column = order[at % order.length];
        if (row && column && editable({ row, column })) return go({ row, column });
      }
      go(active);
    };

    /** The cell something happened in. Nothing for editors and panels, which look after themselves. */
    const placeIn = (event: { target: EventTarget; currentTarget: Element }): Place | null => {
      const target = event.target as HTMLElement;
      if (!event.currentTarget.contains(target) || target.closest(TYPING)) return null;
      const cell = target.closest<HTMLTableCellElement>("td,th");
      const row = cell?.closest<HTMLElement>("tbody tr[data-row]")?.dataset.row;
      const column = keyOf(cell);
      return row && column ? { row, column } : null;
    };

    const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
      if (event.defaultPrevented || event.nativeEvent.isComposing) return;
      const here = placeIn(event);
      if (!here || !active) return;
      const { key, shiftKey } = event;
      const ctrl = event.ctrlKey || event.metaKey;
      const data = columnAt(here.column) >= 0;
      const far = 1e9;
      const done = () => event.preventDefault();
      const move = (down: number, along: number) => {
        done();
        if (shiftKey && data) stretch(from(head ?? active ?? here, down, along, true));
        else go(from(here, down, along, false));
      };
      switch (key) {
        case "ArrowDown":
          return move(ctrl ? far : 1, 0);
        case "ArrowUp":
          return move(ctrl ? -far : -1, 0);
        case "ArrowRight":
          return move(0, ctrl ? far : 1);
        case "ArrowLeft":
          return move(0, ctrl ? -far : -1);
        case "PageDown":
        case "PageUp":
          return move(key === "PageDown" ? 10 : -10, 0);
        case "Home":
          return move(ctrl ? -far : 0, -far);
        case "End":
          return move(ctrl ? far : 0, far);
      }
      if (!data) return;
      if (ctrl && !event.altKey) {
        const letter = key.toLowerCase();
        if (letter === "a") {
          done();
          const { ids } = map.current.rows;
          const order = map.current.columns;
          const [last, end] = [ids.at(-1), order.at(-1)];
          if (!ids[0] || !order[0] || !last || !end) return;
          head = { row: last, column: end };
          active = { row: ids[0], column: order[0] };
          wanted = true;
          if (!cellOf(active)) scrollTo.current?.(0);
          draw();
          tell();
        } else if (letter === "d") {
          done();
          fillDown();
        }
        return;
      }
      if (key === "Escape" && head) {
        done();
        head = null;
        draw();
      } else if (key === "Delete" || key === "Backspace") {
        done();
        if (latest.current.options.editing) clear();
      } else if (key === "Enter" || key === "F2" || key === " ") {
        done();
        if (edit(here)) return;
        // A link or a button in a cell that cannot be changed.
        if (key !== " ") cellOf(here)?.querySelector<HTMLElement>("a,button")?.click();
        else announce(say().cellLocked);
      } else if (key.length === 1 && !event.altKey) {
        const column = latest.current.column(here.column);
        const kind = column && editorOf(column);
        if (kind === "text" || kind === "number" || kind === "date") {
          done();
          edit(here, key);
        }
      }
    };

    /** Follows the mouse until people let go, and scrolls when they reach an edge. */
    const drag = (onOver: (place: Place) => void, onDone: () => void) => {
      let [x, y] = [0, 0];
      let moved = false;
      let frame = 0;
      const scroller = wrapper?.parentElement;
      const over = () => {
        const cell = document.elementFromPoint(x, y)?.closest<HTMLElement>("td,th");
        const row = cell?.closest<HTMLElement>("tbody tr[data-row]");
        if (!row?.dataset.row || !wrapper?.contains(row) || columnAt(keyOf(cell)) < 0) return;
        onOver({ row: row.dataset.row, column: keyOf(cell) });
      };
      const move = (event: globalThis.MouseEvent) => {
        [x, y] = [event.clientX, event.clientY];
        moved = true;
        over();
      };
      const creep = () => {
        frame = requestAnimationFrame(creep);
        if (!moved || !scroller) return;
        const edge = scroller.getBoundingClientRect();
        const push = (at: number, low: number, high: number) =>
          at > high - EDGE ? STEP : at < low + EDGE ? -STEP : 0;
        const top = scroller.querySelector("thead")?.getBoundingClientRect().height ?? 0;
        const inside = scroller.scrollHeight > scroller.clientHeight;
        const down = inside
          ? push(y, edge.top + top, edge.bottom)
          : push(y, Math.max(0, edge.top), innerHeight);
        const across = push(x, edge.left, edge.right);
        if (!down && !across) return;
        if (inside || !down) scroller.scrollBy({ left: across, top: down, behavior: "instant" });
        else scrollBy({ top: down, behavior: "instant" });
        over();
      };
      const stop = () => {
        cancelAnimationFrame(frame);
        removeEventListener("mousemove", move);
        removeEventListener("mouseup", stop);
        onDone();
      };
      addEventListener("mousemove", move);
      addEventListener("mouseup", stop);
      frame = requestAnimationFrame(creep);
    };

    const onMouseDown = (event: MouseEvent<HTMLTableElement>) => {
      const place = placeIn(event);
      if (!place) return;
      const target = event.target as HTMLElement;
      const cell = target.closest<HTMLTableCellElement>("td,th");
      const inData = columnAt(place.column) >= 0;
      const range = box();
      if (event.button !== 0) {
        // A right click inside the range is about the whole range.
        const at = [rowAt(place.row), columnAt(place.column)] as const;
        const inside =
          range &&
          at[0] >= range.top &&
          at[0] <= range.bottom &&
          at[1] >= range.start &&
          at[1] <= range.end;
        if (event.button === 2 && inData && !inside) go(place);
        return;
      }
      if (cell?.hasAttribute("data-handle") && range) {
        const edge = cell.getBoundingClientRect();
        if (event.clientX > edge.right - 10 && event.clientY > edge.bottom - 10) {
          event.preventDefault();
          drag(
            ({ row }) => {
              const at = rowAt(row);
              filling = {
                ...range,
                top: Math.min(range.top, at),
                bottom: Math.max(range.bottom, at),
              };
              draw();
            },
            () => {
              const target = filling;
              filling = null;
              if (!target) return;
              const { ids } = map.current.rows;
              repeat(range, target);
              const [first, last] = [ids[target.top], ids[target.bottom]];
              const [c, d] = [map.current.columns[target.start], map.current.columns[target.end]];
              if (first && last && c && d) {
                active = { row: first, column: c };
                head = { row: last, column: d };
              }
              wanted = true;
              draw();
            },
          );
          return;
        }
      }
      if (target.closest(CONTROL)) {
        active = place;
        head = null;
        used = true;
        draw();
        return;
      }
      if (!inData) return;
      event.preventDefault();
      if (event.shiftKey) return stretch(place);
      go(place);
      drag(
        (over) => {
          if (over.row === (head ?? active)?.row && over.column === (head ?? active)?.column)
            return;
          head = over;
          draw();
          tell();
        },
        () => {},
      );
    };

    const onDoubleClick = (event: MouseEvent<HTMLTableElement>) => {
      const place = placeIn(event);
      if (place && !(event.target as HTMLElement).closest(CONTROL)) edit(place);
    };
    const onFocus = (event: FocusEvent<HTMLTableElement>) => {
      const place = placeIn(event);
      if (!place) return;
      const same = place.row === active?.row && place.column === active.column;
      if (same && used) return;
      active = place;
      if (!same) head = null;
      used = true;
      draw();
    };
    const onCopy = (event: ClipboardEvent<HTMLTableElement>) => {
      const range = placeIn(event) && box();
      if (!range) return;
      event.preventDefault();
      const lines = textIn(range);
      event.clipboardData.setData(
        "text/plain",
        lines
          .map((line) => line.map((cell) => cell.replace(/[\t\r\n]+/g, " ")).join("\t"))
          .join("\n"),
      );
      announce(say().copied(...both(lines.length * (lines[0]?.length ?? 0))));
    };
    const onCut = (event: ClipboardEvent<HTMLTableElement>) => {
      onCopy(event);
      if (event.defaultPrevented && latest.current.options.editing) clear();
    };
    const onPaste = (event: ClipboardEvent<HTMLTableElement>) => {
      if (!placeIn(event)) return;
      event.preventDefault();
      paste(event.clipboardData.getData("text/plain"));
    };

    const driver: GridDriver = {
      tableProps: {
        role: "grid",
        "aria-multiselectable": true,
        onKeyDown,
        onMouseDown,
        onDoubleClick,
        onFocus,
        onCopy,
        onCut,
        onPaste,
      },
      onDraw: (el) => {
        wrapper = el;
        draw();
      },
      keep: () => (used ? (active?.row ?? null) : null),
      scrollTo,
      afterEdit,
    };
    return {
      driver,
      chosen: () => {
        const range = box();
        if (!range) return { cells: 0, rows: 0, editable: false };
        const cells = each(range);
        return {
          cells: cells.length,
          rows: range.bottom - range.top + 1,
          editable: cells.some(({ place }) => editable(place)),
        };
      },
      copy: () => {
        const range = box();
        if (range)
          void copyCells(textIn(range)).then((fine) =>
            announce(
              fine
                ? say().cellsCopied
                : wordsFor("dataTable", dataTableWords, latest.current.settings).cannotCopy,
            ),
          );
      },
      fillDown,
      clear,
    };
  });
  return grid;
}
