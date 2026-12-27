import { ArrowUp, WarningCircle } from "@phosphor-icons/react";
import { defaultRangeExtractor, useVirtualizer } from "@tanstack/react-virtual";
import {
  type ComponentProps,
  type CSSProperties,
  Fragment,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { EmptyState } from "../empty-state/empty-state";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { Marker } from "../lib/marker";
import { prefersReducedMotion } from "../lib/motion";
import { useReorder } from "../lib/reorder";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { LoadingBar } from "../loading-bar/loading-bar";
import { Skeleton } from "../skeleton/skeleton";
import { CardList } from "./cards";
import type { AfterEdit } from "./cell-editor";
import { type AnyTable, CopiedContext, countOf, TableContext } from "./context";
import { describeFilter, describeGroup } from "./filters";
import { FullValue } from "./full-value";
import { GroupRow, groupWidth, STACK } from "./group-row";
import { HeaderCell, HeaderGroupCell, pinClass } from "./header-cell";
import {
  alignOf,
  clampWidth,
  EXPAND_WIDTH,
  fitColumns,
  INDENT,
  MOVE_WIDTH,
  type Pin,
  rowEstimate,
  rowHeight,
  SELECT_WIDTH,
} from "./layout";
import type { TableLine } from "./lines";
import { MoveMenu, type MoveTarget } from "./move-menu";
import { measure, useNaturalWidths } from "./natural";
import { type RowApi, type RowEditing, TableRow } from "./row";
import { type ActionsShown, actionsWidth } from "./row-actions";
import { copyRows, RowMenu, type RowMenuTarget } from "./row-menu";
import { summariesOf, summaryWidth } from "./summary";
import { SummaryRow } from "./summary-row";
import { TableFooter } from "./table-footer";
import type { RowAction, RowMove } from "./types";
import type { DataTableState } from "./use-data-table";
import { textOf } from "./values";
import { dataTableWords } from "./words";

export interface DataTableProps<Row extends object> {
  /** From `useDataTable`. */
  table: DataTableState<Row>;
  /** What the table lists, in Title Case: "Invoices". Names it for screen readers. */
  label: string;
  /** Above the rows, usually a TableToolbar. */
  toolbar?: ReactNode;
  /**
   * Appears while rows are chosen, usually a BulkActionBar. It takes the place of the toolbar, and
   * on phones it is at the bottom, near the thumb.
   */
  bulkActions?: ReactNode;
  /** Under the rows. `false` leaves it out. @default a TableFooter */
  footer?: ReactNode;
  /** Opens a row's record. The first cell becomes a button, and the whole row can be clicked. */
  onOpenRow?: (row: Row) => void;
  /** Makes the first cell a link to the record's own page. */
  rowHref?: (row: Row) => string | undefined;
  /** The record that is open, or was last open. Its row stays marked, so people find it again. */
  currentRow?: string | null;
  /** What people can do with a row. Up to two `primary` ones show as icon buttons. */
  rowActions?: (row: Row) => readonly RowAction<Row>[];
  /**
   * When the buttons in each row show. `hover` shows them on the row the pointer or keyboard is
   * on, and always on a touch screen. @default "hover"
   */
  showRowActions?: ActionsShown;
  /**
   * Opens a menu where people right-click a row: its actions, copying it, and finding more like
   * it. Links, inputs and chosen text keep the browser's own menu. @default false
   */
  rowMenu?: boolean;
  /**
   * Adds a handle to each row for putting rows in order by hand: by dragging, or from its menu.
   * Save the new order here. It rests while rows are sorted, filtered or grouped.
   */
  onMoveRow?: (move: RowMove<Row>) => void;
  /** Adds an arrow to each row that unfolds this underneath. */
  renderDetail?: (row: Row) => ReactNode;
  /** The column menu, and dragging headers to move and resize them. @default true */
  arrange?: boolean;
  /**
   * `content` makes each column as wide as its longest value and leaves any spare room empty
   * after the last one. `fill` shares the spare room among the columns. @default "content"
   */
  columnWidths?: "content" | "fill";
  /** Scrolls the rows inside the table instead of with the page. Needed for `paging="scroll"`. */
  maxHeight?: number | string;
  /** Room above a header that stays in view, for an app header of this height. @default 0 */
  stickyTop?: number;
  /** On narrow screens, a card for each row, or the table scrolling sideways. @default "cards" */
  phone?: "cards" | "scroll";
  /** Shown when there are no rows at all yet, usually an EmptyState. */
  empty?: ReactNode;
  className?: string;
}

/** What a Data Grid adds to the table it is drawn with. */
export interface GridDriver {
  tableProps: ComponentProps<"table">;
  /** Runs after every draw, to mark the chosen cells again. */
  onDraw: (wrapper: HTMLElement) => void;
  /** The row that stays on the page while others scroll away: the one with focus. */
  keep: () => string | null;
  /** Set by the table: brings a row into view when it is not drawn. */
  scrollTo: RefObject<((row: number) => void) | null>;
  afterEdit: (then: AfterEdit) => void;
  /** More items for the right-click menu, about the chosen cells. */
  menu?: () => ReactNode;
}

/** Narrower than this and rows become cards. */
const PHONE = 600;
/** For rows that reach across every column and say nothing about how wide one is. */
const unmeasured = "in-data-measuring:hidden";
/** For rows that only take up space. */
const HIDDEN = { "aria-hidden": true } as const;
/** Longer lists jump straight to their new order. */
const GLIDE_LIMIT = 60;

/**
 * A full table for real work: sort, pin, move and resize columns, choose rows, open a record.
 * Add a TableToolbar, a FilterBar, a BulkActionBar and the rest only where people need them. On
 * phones the same rows become cards.
 */
export function DataTable<Row extends object>(props: DataTableProps<Row>): ReactElement {
  return <TableFrame {...props} />;
}

/** The table itself, shared by Data Table and Data Grid. */
export function TableFrame<Row extends object>({
  table,
  label,
  toolbar,
  bulkActions,
  footer,
  onOpenRow,
  rowHref,
  currentRow,
  rowActions,
  showRowActions = "hover",
  rowMenu = false,
  onMoveRow,
  renderDetail,
  arrange = true,
  columnWidths = "content",
  maxHeight,
  stickyTop = 0,
  phone = "cards",
  empty,
  className,
  grid: driver,
}: DataTableProps<Row> & { grid?: GridDriver }): ReactElement {
  const write = useCount();
  const words = useWords("dataTable", dataTableWords);
  const {
    options,
    view,
    visibleColumns,
    pageRows,
    selection,
    noun,
    titleColumn,
    expanded,
    rowId,
    cards,
    setLayout,
  } = table;
  const { loading = false, error, onRetry, selectable, paging = "pages" } = options;
  const [, many] = noun;
  const { filtered } = table;
  const nameOf = (row: Row): string =>
    (titleColumn && textOf(titleColumn, row, table.settings)) || noun[0];
  const virtual = paging === "scroll";
  const query = options.server ? "" : view.search;

  /* Size. */
  const box = useRef<HTMLElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLTableElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the scroller comes and goes with the cards
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      // The table's own scrollbar takes some of that.
      setRoom(scroller.current?.clientWidth ?? width);
      const narrow = width > 0 && width < PHONE;
      setLayout(narrow, narrow && phone === "cards");
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (scroller.current) observer.observe(scroller.current);
    return () => observer.disconnect();
  }, [phone, setLayout, cards]);

  const [draft, setDraft] = useState<Record<string, number>>({});
  const mostActions = useMemo(
    () =>
      rowActions
        ? pageRows.slice(0, 50).reduce((most, row) => {
            const width = actionsWidth(rowActions(row) as readonly RowAction<never>[]);
            return Math.max(most, width);
          }, 44)
        : 0,
    [rowActions, pageRows],
  );
  const movable = Boolean(onMoveRow) && !table.nested;
  const before =
    (movable ? MOVE_WIDTH : 0) +
    (selectable ? SELECT_WIDTH : 0) +
    (renderDetail ? EXPAND_WIDTH : 0);
  const { server, getChildren, editing } = options;
  const { current } = table;
  const summed = useMemo(() => {
    const rows = server ? pageRows : table.matchedRows;
    // A row that holds others usually shows their total, so adding it too would count twice.
    const once = getChildren ? rows.filter((row) => !getChildren(row)?.length) : rows;
    return editing?.drafts.size ? once.map(current) : once;
  }, [server, pageRows, table.matchedRows, getChildren, editing?.drafts, current]);
  const summaries = useMemo(
    () => summariesOf(visibleColumns, summed, server?.summaries),
    [visibleColumns, summed, server?.summaries],
  );
  const natural = useNaturalWidths({
    table: grid,
    columns: visibleColumns,
    rows: options.rows,
    shown: pageRows,
    settings: table.settings,
    marks: table.highlight,
    ready: !cards && room > 0 && pageRows.length > 0,
  });
  const { widths, spare } = useMemo(() => {
    const needs = new Map(
      visibleColumns.flatMap((column) => {
        const summary = summaries.get(column.id);
        return summary ? [[column.id, summaryWidth(column, summary, table.settings)] as const] : [];
      }),
    );
    // A group's name stops where the totals start. With only one column before them, that column
    // makes room for the name.
    const [first, second] = visibleColumns;
    if (first && typeof second?.summary === "string")
      needs.set(first.id, Math.max(needs.get(first.id) ?? 0, groupWidth(table.lines)));
    return fitColumns(
      visibleColumns,
      { ...view.widths, ...draft },
      room - before - mostActions,
      natural,
      { needs, fill: columnWidths === "fill" },
    );
  }, [
    visibleColumns,
    view.widths,
    draft,
    room,
    before,
    mostActions,
    natural,
    summaries,
    columnWidths,
    table.settings,
    table.lines,
  ]);
  const total = widths.reduce((sum, width) => sum + width, before + mostActions + spare);
  const overflows = room > 0 && total > room + 1;
  // Only a table that scrolls by itself may cut off the page's own scrolling.
  const inner = virtual || overflows || maxHeight !== undefined;

  /* Pinned columns. On a narrow screen the first column stays, so rows keep their names. */
  const start = view.pinned.start;
  const end = view.pinned.end;
  const { pins, controls } = useMemo(() => {
    const pinnedStart = new Set(start);
    const pinnedEnd = new Set(end);
    const first = visibleColumns[0];
    if (overflows && pinnedStart.size === 0 && first && (widths[0] ?? 0) + before < room * 0.55)
      pinnedStart.add(first.id);
    const list: (Pin | undefined)[] = visibleColumns.map(() => undefined);
    let left = before;
    let lastStart = -1;
    visibleColumns.forEach((column, i) => {
      if (!pinnedStart.has(column.id)) return;
      list[i] = { side: "start", edge: false, style: { insetInlineStart: left } };
      left += widths[i] ?? 0;
      lastStart = i;
    });
    let right = mostActions;
    let firstEnd = -1;
    for (let i = visibleColumns.length - 1; i >= 0; i -= 1) {
      if (!pinnedEnd.has(visibleColumns[i]?.id ?? "")) continue;
      list[i] = { side: "end", edge: false, style: { insetInlineEnd: right } };
      right += widths[i] ?? 0;
      firstEnd = i;
    }
    const atStart = list[lastStart];
    if (atStart) atStart.edge = true;
    const atEnd = list[firstEnd];
    if (atEnd) atEnd.edge = true;
    const own = (side: "start" | "end", offset: number, edge: boolean): Pin => ({
      side,
      edge,
      style: side === "start" ? { insetInlineStart: offset } : { insetInlineEnd: offset },
    });
    return {
      pins: list,
      controls: {
        move: movable ? own("start", 0, lastStart < 0 && !renderDetail && !selectable) : undefined,
        select: selectable
          ? own("start", movable ? MOVE_WIDTH : 0, lastStart < 0 && !renderDetail)
          : undefined,
        expand: renderDetail ? own("start", before - EXPAND_WIDTH, lastStart < 0) : undefined,
        actions: rowActions ? own("end", 0, firstEnd < 0) : undefined,
      },
    };
  }, [
    start,
    end,
    visibleColumns,
    widths,
    before,
    mostActions,
    overflows,
    room,
    selectable,
    movable,
    renderDetail,
    rowActions,
  ]);
  const lead = (movable ? 1 : 0) + (selectable ? 1 : 0) + (renderDetail ? 1 : 0);
  const rest = spare > 0;
  const span = visibleColumns.length + lead + (rest ? 1 : 0) + (rowActions ? 1 : 0);

  /* Headings shared by columns that sit side by side. */
  const headings = useMemo(() => {
    if (!visibleColumns.some((column) => column.headerGroup)) return null;
    const runs: { key: string; label: string | undefined; from: number; span: number }[] = [];
    visibleColumns.forEach((column, i) => {
      const last = runs.at(-1);
      const label = column.headerGroup;
      // A pinned column stays while the rest scroll, so a heading cannot reach across.
      const apart = pins[i]?.side !== pins[i - 1]?.side;
      if (label && last?.label === label && !apart) last.span += 1;
      else runs.push({ key: column.id, label, from: i, span: 1 });
    });
    return runs;
  }, [visibleColumns, pins]);
  const headRows = headings ? 2 : 1;

  /* Shadows beside pinned columns, only while something is hidden under them. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: measured again when the size changes
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const mark = () => {
      const at = Math.abs(el.scrollLeft);
      el.toggleAttribute("data-start", at > 1);
      el.toggleAttribute("data-end", at < el.scrollWidth - el.clientWidth - 1);
      el.toggleAttribute("data-top", el.scrollTop > 1);
    };
    mark();
    el.addEventListener("scroll", mark, { passive: true });
    return () => el.removeEventListener("scroll", mark);
  }, [total, room, cards]);

  /* Moving columns by their headers. */
  const {
    dragging,
    start: startDrag,
    justDragged,
  } = useReorder({
    axis: "x",
    container: wrapper,
    ids: table.zoneOf,
    onMove: (id, to) => {
      table.placeColumn(id, to);
      announce(words.columnMoved(table.column(id)?.header ?? "", to + 1));
    },
  });

  /* Moving rows by their handles. */
  const rowsBox = useRef<HTMLTableSectionElement>(null);
  const glide = useRef(false);
  const stuck = !movable
    ? null
    : view.groupBy.length > 0
      ? words.stuckGrouped
      : view.sort.length > 0
        ? words.stuckSorted
        : filtered
          ? words.stuckFiltered
          : null;
  const placeOf = (id: string) => options.rows.findIndex((row) => rowId(row) === id);
  const moveRow = (id: string, to: number) => {
    const from = placeOf(id);
    const row = options.rows[from];
    if (!row || to < 0 || to >= options.rows.length || to === from) return;
    const rows = [...options.rows];
    rows.splice(from, 1);
    rows.splice(to, 0, row);
    onMoveRow?.({ row, id, from, to, rows });
    announce(words.rowMoved(nameOf(row), to + 1, rows.length));
  };
  const {
    dragging: rowDrag,
    start: dragRow,
    justDragged: rowJustDragged,
  } = useReorder({
    axis: "y",
    container: rowsBox,
    ids: () =>
      [...(rowsBox.current?.querySelectorAll<HTMLElement>("tr[data-reorder]") ?? [])].map(
        (row) => row.dataset.reorder ?? "",
      ),
    onMove: (id, to) => {
      const drawnRows = [
        ...(rowsBox.current?.querySelectorAll<HTMLElement>("tr[data-reorder]") ?? []),
      ];
      moveRow(id, placeOf(drawnRows[to]?.dataset.reorder ?? ""));
    },
    scroller: () => (inner ? scroller.current : null),
  });
  const rowSteps = useMemo(() => {
    const steps = new Map<string, number>();
    if (!rowDrag) return steps;
    const list = [...(rowsBox.current?.querySelectorAll<HTMLElement>("tr[data-reorder]") ?? [])];
    const height = list[rowDrag.from]?.offsetHeight ?? 0;
    const { from, to } = rowDrag;
    list.forEach((el, i) => {
      const id = el.dataset.reorder ?? "";
      if (i > from && i <= to) steps.set(id, -height);
      if (i < from && i >= to) steps.set(id, height);
    });
    steps.set(rowDrag.id, rowDrag.by);
    return steps;
  }, [rowDrag]);
  const [moving, setMoving] = useState<{ target: MoveTarget; open: boolean } | null>(null);
  const drop = useMemo(() => {
    if (!dragging || !wrapper.current) return null;
    const ids = table.zoneOf(dragging.id);
    const outer = wrapper.current.getBoundingClientRect();
    const find = (id: string | undefined) =>
      wrapper.current
        ?.querySelector(`th[data-reorder="${CSS.escape(id ?? "")}"]`)
        ?.getBoundingClientRect();
    const mine = find(dragging.id);
    const target = find(ids[dragging.to]);
    if (!mine || !target) return null;
    return {
      chip: mine.left - outer.left + dragging.by,
      line:
        dragging.to === dragging.from
          ? null
          : (dragging.to > dragging.from ? target.right : target.left) - outer.left,
    };
  }, [dragging, table.zoneOf]);

  /** Makes a column wide enough for its longest value, however long. */
  const fit = (id: string) => {
    const column = table.column(id);
    if (!column || !grid.current) return;
    const width = Math.max(natural.get(id) ?? 0, measure(grid.current).get(id) ?? 0);
    table.setView(({ widths: set }) => ({ widths: { ...set, [id]: clampWidth(column, width) } }));
  };

  /* Only the rows in view are drawn when there may be thousands. */
  const lines = useMemo(() => {
    let index = 0;
    type Drawn = TableLine<Row> & { index: number; detail: boolean };
    return table.lines.flatMap((line): Drawn[] => {
      if (line.kind !== "row") return [{ ...line, index: -1, detail: false }];
      const each = { ...line, index: index++, detail: false };
      return renderDetail && expanded.has(line.id)
        ? [each, { ...each, key: `${line.key}+`, detail: true }]
        : [each];
    });
  }, [table.lines, renderDetail, expanded]);
  const gridded = driver !== undefined;
  /** For each line, the headings of the groups it is in, so they can stay in view above it. */
  const headingsOf = useMemo(() => {
    let path: readonly number[] = [];
    return lines.map((line, i) => {
      const around = path;
      if (line.kind === "group") {
        path = [...path.slice(0, line.depth), i];
        return around.slice(0, line.depth);
      }
      return around;
    });
  }, [lines]);
  const lineOf = useMemo(
    () => new Map(gridded ? lines.map((line, i) => [line.key, i]) : []),
    [gridded, lines],
  );
  const windowed = useVirtualizer({
    count: virtual && !cards ? lines.length : 0,
    getScrollElement: () => scroller.current,
    estimateSize: () => rowEstimate[view.density],
    getItemKey: (i) => lines[i]?.key ?? i,
    overscan: 12,
    // The cell with focus stays on the page, or the keyboard would lose its place.
    rangeExtractor: (range) => {
      const shown = defaultRangeExtractor(range);
      const kept = driver?.keep();
      const keep = kept == null ? undefined : lineOf.get(kept);
      const extra = [
        ...(headingsOf[range.startIndex] ?? []),
        ...(keep === undefined ? [] : [keep]),
      ];
      const missing = extra.filter((i) => !shown.includes(i));
      return missing.length === 0 ? shown : [...missing, ...shown].sort((a, b) => a - b);
    },
  });
  if (driver)
    driver.scrollTo.current = (row) => {
      const at = lines.findIndex((each) => each.kind === "row" && each.index === row);
      if (virtual) windowed.scrollToIndex(at);
    };
  const drawn = virtual ? windowed.getVirtualItems() : null;
  const padBottom = drawn?.length ? windowed.getTotalSize() - (drawn.at(-1)?.end ?? 0) : 0;
  const lastDrawn = drawn?.at(-1)?.index ?? 0;
  const { hasMore, page, setPage } = table;
  const wantsMore = Boolean(options.server) && virtual && lastDrawn >= lines.length - 10;
  useEffect(() => {
    if (wantsMore && hasMore && !loading && pageRows.length > 0) setPage(page + 1);
  }, [wantsMore, hasMore, loading, page, setPage, pageRows.length]);

  // A new question or page starts from its first row.
  const question = `${page}|${JSON.stringify([view.sort, view.filters, view.filterGroups, view.match, view.search, view.groupBy])}`;
  const asked = useRef(question);
  useEffect(() => {
    if (asked.current === question) return;
    asked.current = question;
    if (paging === "pages" || !options.server) {
      if (paging !== "more") scroller.current?.scrollTo({ top: 0 });
    }
  }, [question, paging, options.server]);

  /* Rows glide to their new places when people sort a short list. */
  const places = useRef<{ sort: unknown; tops: Map<string, number> }>({
    sort: view.sort,
    tops: new Map(),
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the rows change
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el || virtual || pageRows.length > GLIDE_LIMIT) {
      places.current = { sort: view.sort, tops: new Map() };
      return;
    }
    const sorted = places.current.sort !== view.sort || glide.current;
    const old = places.current.tops;
    const tops = new Map<string, number>();
    const still = !sorted || prefersReducedMotion(el);
    const opened = glide.current;
    glide.current = false;
    for (const row of el.querySelectorAll<HTMLElement>("tr[data-row],tr[data-group]")) {
      const id = row.dataset.row ?? row.dataset.group ?? "";
      const top = row.offsetTop;
      tops.set(id, top);
      const from = old.get(id);
      if (still || from === top || !row.animate) continue;
      if (from === undefined) {
        // Rows that were folded away fade in while the ones below make room.
        if (opened)
          row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "ease-out" });
        continue;
      }
      row.animate([{ transform: `translateY(${from - top}px)` }, { transform: "none" }], {
        duration: 320,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
      });
    }
    places.current = { sort: view.sort, tops };
  }, [table.lines, view.sort, view.density, view.wrap, cards]);

  /* Says how many rows are left after searching or filtering. */
  const { matchedCount } = table;
  const said = useRef({ matchedCount, filtered });
  useEffect(() => {
    const last = said.current;
    if (loading || (last.matchedCount === matchedCount && last.filtered === filtered)) return;
    said.current = { matchedCount, filtered };
    if (matchedCount === undefined || !(filtered || last.filtered)) return;
    const timer = setTimeout(
      () =>
        announce(
          matchedCount === 0
            ? words.noneMatchSpoken(many)
            : words.found(countOf(matchedCount, noun, table.settings.locale)),
        ),
      400,
    );
    return () => clearTimeout(timer);
  }, [matchedCount, filtered, loading, many, noun, table.settings.locale, words]);

  /* What rows can ask for. The object stays the same, so rows that did not change do not redraw. */
  const live = useRef({ table, onOpenRow, dragRow, rowJustDragged, driver });
  live.current = { table, onOpenRow, dragRow, rowJustDragged, driver };
  const [api] = useState<RowApi<Row>>(() => ({
    select: (id, on, range) => live.current.table.selection.toggle(id, on, range),
    expand: (id) => live.current.table.toggleExpanded(id),
    open: (row) => live.current.onOpenRow?.(row),
    unfold: (id) => {
      const { table: now } = live.current;
      const line = now.lines.find((each) => each.kind === "row" && each.id === id);
      if (line?.kind !== "row") return;
      glide.current = true;
      now.unfold(id);
      if (!line.open && !now.options.getChildren?.(line.row)?.length)
        now.options.onUnfold?.(line.row);
    },
    edit: (id, column) => live.current.table.options.editing?.open(id, column),
    change: (cells) => live.current.table.options.editing?.change(cells),
    closeEditor: (then) => {
      live.current.table.options.editing?.close();
      live.current.driver?.afterEdit(then);
    },
    drag: (event, id) => live.current.dragRow(event, id),
    moveMenu: (handle, id) => {
      if (!live.current.rowJustDragged()) setMoving({ target: { handle, id }, open: true });
    },
  }));

  const editParts = editing?.parts;
  const rowEditing = useMemo(
    (): RowEditing | undefined => editParts && { Cell: editParts.Cell, grid: gridded },
    [editParts, gridded],
  );

  /* The menu where people right-click. */
  const [menu, setMenu] = useState<{ target: RowMenuTarget; open: boolean } | null>(null);
  const openMenu = (event: MouseEvent<HTMLElement>) => {
    const from = event.target as HTMLElement;
    const line = from.closest<HTMLElement>("tr[data-row]");
    // Links, inputs and chosen text have a browser menu worth keeping. So does Shift.
    if (!line || event.shiftKey || from.closest("a,input,textarea")) return;
    if (!driver && window.getSelection()?.toString()) return;
    const row = pageRows.find((each) => rowId(each) === line.dataset.row);
    if (!row) return;
    event.preventDefault();
    const cell = from.closest<HTMLElement>("[data-column]");
    const keyboard = event.clientX === 0 && event.clientY === 0;
    const box = keyboard ? from.getBoundingClientRect() : null;
    setMenu({
      target: {
        id: rowId(row),
        name: nameOf(row),
        column: cell?.dataset.column ?? null,
        x: box ? box.left + 8 : event.clientX,
        y: box ? box.bottom : event.clientY,
      },
      open: true,
    });
  };

  /* Copying chosen rows, and undoing edits, from the keyboard. */
  const [copied, setCopied] = useState<ReadonlySet<string>>(new Set());
  const flash = useCallback((ids: readonly string[]) => {
    setCopied(new Set(ids));
  }, []);
  useEffect(() => {
    if (copied.size === 0) return;
    const timer = setTimeout(() => setCopied(new Set()), 1200);
    return () => clearTimeout(timer);
  }, [copied]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onKey = async (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.defaultPrevented) return;
      if ((event.target as HTMLElement).closest("input:not([type=radio]),textarea")) return;
      const { table: now, driver: gridding } = live.current;
      const key = event.key.toLowerCase();
      const change = now.options.editing;
      if (change && (key === "z" || key === "y")) {
        event.preventDefault();
        if (key === "y" || event.shiftKey) change.redo();
        else change.undo();
      } else if (key === "c" && !gridding && !window.getSelection()?.toString()) {
        const { rows } = now.selection;
        if (rows.length === 0) return;
        event.preventDefault();
        if (await copyRows(now, rows)) flash(now.selection.ids);
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [flash]);

  useLayoutEffect(() => {
    if (wrapper.current) driver?.onDraw(wrapper.current);
  });
  const radios = useId();

  /* The states a table can be in without rows. */
  const none = table.lines.length === 0;
  const busy = loading && none;
  const blame = none && !loading && !error && filtered ? table.blame() : null;
  const blamed = blame && blame.filter !== "search" ? blame.filter : null;
  const blamedSet = blamed && "filters" in blamed ? blamed : null;
  const blamedOne = blamed && !("filters" in blamed) ? blamed : null;
  const blamedColumn = blamedOne && table.column(blamedOne.column);
  const blamedWords =
    blamedOne && blamedColumn
      ? describeFilter(blamedColumn, blamedOne, table.settings).filter(Boolean).join(" ")
      : blamedSet
        ? describeGroup(blamedSet, table.column, table.settings)
        : "";
  const message = error ? (
    <EmptyState
      size="sm"
      kind="error"
      title={words.cannotLoad(many)}
      headingLevel={3}
      actions={
        onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {words.tryAgain}
          </Button>
        )
      }
    >
      {error}
    </EmptyState>
  ) : filtered ? (
    <EmptyState
      size="sm"
      kind="no-results"
      title={words.noneMatch(many)}
      headingLevel={3}
      actions={
        <>
          {blame && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                blamedSet
                  ? table.removeFilterGroup(blamedSet.id)
                  : blamedOne
                    ? table.removeFilter(blamedOne.column)
                    : table.setView({ search: "" })
              }
            >
              {blamedSet
                ? words.removeFilterGroup
                : blamedColumn
                  ? words.removeFilter(blamedColumn.header)
                  : words.clearSearch}
            </Button>
          )}
          <Button variant={blame ? "ghost" : "secondary"} size="sm" onClick={table.clearFilters}>
            {blame
              ? words.clearEverything
              : view.search.trim()
                ? words.clearSearch
                : words.clearFilters}
          </Button>
        </>
      }
    >
      {blame
        ? (blamedWords ? words.hiddenByFilter : words.hiddenBySearch)(
            blamedWords || view.search.trim(),
            countOf(blame.count, noun, table.settings.locale),
          )
        : words.tryOthers}
    </EmptyState>
  ) : (
    (empty ?? <EmptyState size="sm" title={words.noneYet(many)} headingLevel={3} />)
  );

  const waiting = table.waiting > 0 && (
    <div className="border-b border-table-divider">
      <button
        type="button"
        onClick={() => {
          table.showWaiting();
          announce(words.rowsAdded(countOf(table.waiting, noun, table.settings.locale)));
        }}
        className="flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 bg-table-new-background type-body-compact-01 font-medium text-table-new-text animate-enter outline-none hover:bg-table-new-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus reduced-motion:animate-none"
      >
        <Icon icon={ArrowUp} size={14} weight="bold" />
        {words.newRows(table.waiting, write(table.waiting), noun[table.waiting === 1 ? 0 : 1])}
      </button>
    </div>
  );

  const headerControls = "border-b border-table-border";
  const activeEditor = editing?.active;
  const toggleGroup = (key: string) => {
    glide.current = true;
    // Closing a heading that is held in view: go to where it really is first, or people would
    // land somewhere among the rows of a later group.
    const line = wrapper.current?.querySelector(`tr[data-group="${CSS.escape(key)}"]`);
    const held = line?.querySelector("th");
    const away =
      line && held ? line.getBoundingClientRect().top - held.getBoundingClientRect().top : 0;
    if (away < -1)
      (inner ? scroller.current : window)?.scrollBy({ top: away, behavior: "instant" });
    table.toggleGroup(key);
  };
  const quickTable: AnyTable = table;
  const oneName = selection.mode === "one" ? radios : undefined;
  const row = (line: (typeof lines)[number], ref?: (el: Element | null) => void, at?: number) => {
    if (line.kind === "group")
      return (
        <GroupRow
          key={line.key}
          ref={ref}
          line={line}
          table={quickTable}
          pins={pins}
          controls={controls}
          widths={widths}
          rest={rest}
          sticky
          index={at}
          onToggle={toggleGroup}
        />
      );
    if (line.kind === "wait")
      return (
        <tr key={line.key} ref={ref} data-index={at} className={unmeasured}>
          <td
            colSpan={span}
            className={cn("border-b border-table-divider", rowHeight[view.density])}
            style={{ paddingInlineStart: before + 40 + line.depth * INDENT }}
          >
            <Skeleton width={160} height={12} />
            <span className="sr-only">{words.loadingInside}</span>
          </td>
        </tr>
      );
    const { id, index } = line;
    if (line.detail) {
      return (
        <tr
          key={line.key}
          ref={ref}
          data-index={at}
          className={cn("bg-table-detail-background", unmeasured)}
        >
          <td colSpan={span} className="border-b border-table-divider p-0">
            <div className="sticky start-0" style={{ width: Math.min(room, total) || undefined }}>
              <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-moderate-01 ease-productive-standard starting:grid-rows-[0fr] starting:opacity-0 reduced-motion:transition-none">
                <div className="min-h-0 overflow-hidden">
                  <section
                    aria-label={words.detailsOf(nameOf(line.row))}
                    className="py-3 pe-4 type-body-compact-01 text-table-text"
                    style={{ paddingInlineStart: before + 12 }}
                  >
                    {renderDetail?.(line.row)}
                  </section>
                </div>
              </div>
            </div>
          </td>
        </tr>
      );
    }
    return (
      <TableRow
        key={id}
        ref={ref}
        row={current(line.row)}
        base={line.row}
        id={id}
        name={nameOf(line.row)}
        index={at ?? index}
        position={
          virtual
            ? index + 1 + headRows
            : paging === "pages" && matchedCount !== undefined
              ? (page - 1) * view.pageSize + index + 1 + headRows
              : undefined
        }
        columns={visibleColumns}
        titleId={titleColumn?.id}
        pins={pins}
        controls={controls}
        rest={rest}
        density={view.density}
        wrap={view.wrap}
        query={query}
        selected={Boolean(selectable) && selection.has(id)}
        some={selection.some(id)}
        selectable={selection.can(line.row)}
        one={oneName}
        depth={table.nested ? line.depth : undefined}
        branch={line.branch}
        open={line.open}
        highlight={table.highlight}
        editing={rowEditing}
        drafts={editing?.drafts.get(id)}
        editColumn={activeEditor?.id === id ? activeEditor.column : undefined}
        typed={activeEditor?.id === id ? activeEditor.text : undefined}
        stuck={stuck}
        shift={rowSteps.get(id) ?? 0}
        lifted={rowDrag?.id === id}
        dragging={rowDrag !== null}
        expanded={expanded.has(id)}
        current={currentRow === id}
        fresh={table.fresh.has(id) || copied.has(id)}
        opens={Boolean(onOpenRow)}
        href={rowHref?.(line.row)}
        actions={rowActions}
        showActions={showRowActions}
        api={api}
      />
    );
  };

  const header = (i: number, tall: number) => {
    const column = visibleColumns[i];
    return (
      column && (
        <HeaderCell
          key={column.id}
          table={table}
          column={column}
          width={widths[i] ?? 0}
          pin={pins[i]}
          arrange={arrange}
          tall={tall}
          last={i === visibleColumns.length - 1 && !rowActions && !rest}
          dragged={dragging?.id === column.id}
          onDragStart={startDrag}
          justDragged={justDragged}
          onResize={(id, width) => setDraft(width === null ? {} : { [id]: width })}
          onFit={fit}
        />
      )
    );
  };
  const hasSummary = visibleColumns.some((column) => column.summary);
  const height =
    maxHeight ?? (virtual ? "min(36rem, 80dvh)" : overflows ? "max(20rem, 80dvh)" : undefined);

  const body = cards ? (
    busy ? (
      <div className="flex flex-col" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex flex-col gap-2 border-b border-table-divider px-4 py-3.5">
            <Skeleton width="55%" height={16} index={i} />
            <Skeleton width="80%" height={12} index={i} />
            <Skeleton width="70%" height={12} index={i} />
          </div>
        ))}
      </div>
    ) : none ? (
      <div className="px-4 py-8">{message}</div>
    ) : (
      <div className="relative" style={{ "--table-top": `${stickyTop}px` } as CSSProperties}>
        <CardList
          table={table}
          label={label}
          query={query}
          nameOf={nameOf}
          currentId={currentRow ?? undefined}
          rowHref={rowHref}
          onOpenRow={onOpenRow}
          rowActions={rowActions}
          renderDetail={renderDetail}
          api={api}
          editing={rowEditing}
          one={oneName}
          movable={movable}
          onToggleGroup={toggleGroup}
        />
        <Marker
          axis="y"
          watch={currentRow}
          selector="[data-current-row]"
          inset={8}
          className="start-0 z-1 w-0.75 rounded-full bg-table-marker"
        />
      </div>
    )
  ) : (
    <div
      ref={scroller}
      // Something that scrolls must be reachable by keyboard.
      {...(inner && (overflows || height)
        ? { role: "region", "aria-label": words.scrollable(label), tabIndex: 0 }
        : {})}
      style={
        {
          maxHeight: inner ? height : undefined,
          // Below the Bulk Action Bar, which stays in view too.
          "--table-top": inner ? "0px" : `calc(${stickyTop}px + var(--table-bar, 0px))`,
          scrollPaddingInlineStart: before + (pins[0]?.side === "start" ? (widths[0] ?? 0) : 0),
          scrollPaddingInlineEnd: mostActions,
          // What the keyboard moves to never ends up under the headings.
          scrollPaddingTop: (headRows > 1 ? 76 : 44) + Math.min(STACK, view.groupBy.length) * 36,
        } as CSSProperties
      }
      className={cn(
        "[--group-row:2.25rem] compact:[--group-row:2rem]",
        "[--group-top:calc(var(--table-top)+2.5rem)] compact:[--group-top:calc(var(--table-top)+2rem)]",
        headRows > 1 &&
          "[--group-top:calc(var(--table-top)+4.5rem)] compact:[--group-top:calc(var(--table-top)+3.75rem)]",
        "group/scroll outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
        inner && "overflow-auto overscroll-x-contain",
      )}
    >
      <div ref={wrapper} className="relative isolate" style={{ width: total || undefined }}>
        <table
          {...driver?.tableProps}
          ref={grid}
          aria-label={label}
          aria-busy={loading || undefined}
          aria-rowcount={
            matchedCount !== undefined && (virtual || paging === "pages")
              ? matchedCount + headRows
              : undefined
          }
          style={{ width: total || "100%" }}
          className="table-fixed border-separate border-spacing-0 type-body-compact-01 text-table-text"
        >
          <colgroup>
            {movable && <col style={{ width: MOVE_WIDTH }} />}
            {selectable && <col style={{ width: SELECT_WIDTH }} />}
            {renderDetail && <col style={{ width: EXPAND_WIDTH }} />}
            {visibleColumns.map((column, i) => (
              <col key={column.id} data-column={column.id} style={{ width: widths[i] }} />
            ))}
            {rest && <col style={{ width: spare }} />}
            {rowActions && <col style={{ width: mostActions }} />}
          </colgroup>
          <thead className="sticky top-(--table-top) z-3 bg-table-header-background">
            <tr className="bg-inherit" aria-rowindex={1}>
              {movable && (
                <th
                  scope="col"
                  rowSpan={headRows > 1 ? headRows : undefined}
                  style={controls.move?.style}
                  className={cn(headerControls, pinClass(controls.move, true))}
                >
                  <span className="sr-only">{words.order}</span>
                </th>
              )}
              {selectable && (
                <th
                  scope="col"
                  rowSpan={headRows > 1 ? headRows : undefined}
                  style={controls.select?.style}
                  className={cn(
                    headerControls,
                    "p-0 ps-3.5 text-start",
                    pinClass(controls.select, true),
                  )}
                >
                  {selection.mode === "one" && <span className="sr-only">{words.choose}</span>}
                  {selection.mode === "many" && (
                    <Checkbox
                      aria-label={paging === "pages" ? words.selectPage : words.selectAll(many)}
                      checked={selection.page === "all"}
                      indeterminate={selection.page === "some"}
                      disabled={none}
                      onCheckedChange={(on) => selection.togglePage(on)}
                      className="align-middle"
                    />
                  )}
                </th>
              )}
              {renderDetail && (
                <th
                  scope="col"
                  rowSpan={headRows > 1 ? headRows : undefined}
                  style={controls.expand?.style}
                  className={cn(headerControls, pinClass(controls.expand, true))}
                >
                  <span className="sr-only">{words.details}</span>
                </th>
              )}
              {headings
                ? headings.map((run) =>
                    run.label ? (
                      <HeaderGroupCell
                        key={run.key}
                        label={run.label}
                        span={run.span}
                        pin={pins[run.from]}
                      />
                    ) : (
                      header(run.from, headRows)
                    ),
                  )
                : visibleColumns.map((_, i) => header(i, 1))}
              {rest && (
                <td
                  aria-hidden="true"
                  rowSpan={headRows > 1 ? headRows : undefined}
                  className={headerControls}
                />
              )}
              {rowActions && (
                <th
                  scope="col"
                  rowSpan={headRows > 1 ? headRows : undefined}
                  style={controls.actions?.style}
                  className={cn(headerControls, pinClass(controls.actions, true))}
                >
                  <span className="sr-only">{words.actions}</span>
                </th>
              )}
            </tr>
            {headings && (
              <tr className="bg-inherit" aria-rowindex={2}>
                {headings.flatMap((run) =>
                  run.label
                    ? Array.from({ length: run.span }, (_, i) => header(run.from + i, 1))
                    : [],
                )}
              </tr>
            )}
          </thead>
          <tbody ref={rowsBox} onContextMenu={rowMenu ? openMenu : undefined}>
            {busy ? (
              Array.from({ length: Math.min(8, view.pageSize) }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: placeholders never move
                <tr key={i} {...HIDDEN} className={unmeasured}>
                  {Array.from({ length: span }, (_unused, j) => (
                    <td
                      // biome-ignore lint/suspicious/noArrayIndexKey: placeholders never move
                      key={j}
                      className={cn("border-b border-table-divider px-3", rowHeight[view.density])}
                    >
                      {j < lead + visibleColumns.length && (
                        <Skeleton
                          width={j === 0 && selectable ? 16 : `${55 + ((i * 7 + j * 13) % 35)}%`}
                          height={12}
                          index={i}
                          className={
                            alignOf(
                              visibleColumns[j - lead] ?? {
                                id: "",
                                header: "",
                              },
                            ) === "end"
                              ? "ms-auto"
                              : undefined
                          }
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : none ? (
              <tr className={unmeasured}>
                <td colSpan={span} className="p-0">
                  <div
                    className="sticky start-0 px-4 py-10"
                    style={{ width: Math.min(room, total) || undefined }}
                  >
                    {message}
                  </div>
                </td>
              </tr>
            ) : drawn ? (
              <>
                {drawn.map((item, i) => {
                  const line = lines[item.index];
                  // The kept row may be far from the rest, so any gap gets its own spacer.
                  const gap = item.start - (drawn[i - 1]?.end ?? 0);
                  return (
                    <Fragment key={item.key}>
                      {gap > 0 && (
                        <tr {...HIDDEN}>
                          <td colSpan={span} style={{ height: gap, padding: 0 }} />
                        </tr>
                      )}
                      {line && row(line, windowed.measureElement, item.index)}
                    </Fragment>
                  );
                })}
                {padBottom > 0 && (
                  <tr {...HIDDEN}>
                    <td colSpan={span} style={{ height: padBottom, padding: 0 }} />
                  </tr>
                )}
              </>
            ) : (
              lines.map((line) => <Fragment key={line.key}>{row(line)}</Fragment>)
            )}
          </tbody>
          {hasSummary && !none && (
            <SummaryRow
              table={table}
              rows={summed}
              summaries={summaries}
              pins={pins}
              before={[controls.move, controls.select, controls.expand].filter(
                (pin) => pin !== undefined,
              )}
              after={[
                ...(rest ? [undefined] : []),
                ...(controls.actions ? [controls.actions] : []),
              ]}
              sticky={inner}
            />
          )}
        </table>
        <Marker
          axis="y"
          watch={currentRow}
          selector="[data-current-row]"
          inset={4}
          className="start-0 z-1 w-0.75 rounded-full bg-table-marker"
        />
        {drop && dragging && (
          <>
            <span
              aria-hidden="true"
              style={{ left: drop.chip }}
              className="pointer-events-none absolute top-1 z-4 flex h-8 items-center rounded-control border border-table-drop-line bg-table-background px-3 type-label-01 font-medium text-table-header-text-active shadow-dragged"
            >
              {table.column(dragging.id)?.header}
            </span>
            {drop.line !== null && (
              <span
                aria-hidden="true"
                style={{ left: drop.line - 1 }}
                className="pointer-events-none absolute inset-y-0 z-4 w-0.5 bg-table-drop-line"
              />
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <TableContext.Provider value={table}>
      <CopiedContext.Provider value={flash}>
        <section
          ref={box}
          aria-label={label}
          data-layout={cards ? "cards" : "table"}
          style={{ "--table-sticky": `${stickyTop}px` } as CSSProperties}
          className={cn(
            "relative min-w-0 overflow-clip rounded-table border border-table-border bg-table-background",
            className,
          )}
        >
          {!cards && bulkActions}
          {toolbar}
          <div className="relative">
            <LoadingBar loading={loading && !none} label={words.updating(many)} />
          </div>
          {busy && (
            <p role="status" className="sr-only">
              {words.loading(many)}
            </p>
          )}
          {error && !none && (
            <div
              role="alert"
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-table-divider px-3 py-2 type-body-compact-01"
            >
              <Icon
                icon={WarningCircle}
                size="sm"
                weight="fill"
                className="text-support-danger-icon"
              />
              <span className="min-w-0 flex-1">{error}</span>
              {onRetry && (
                <Button variant="ghost" size="sm" onClick={onRetry}>
                  {words.tryAgain}
                </Button>
              )}
            </div>
          )}
          {waiting}
          {body}
          {cards && bulkActions}
          <FullValue within={box} />
          {editing?.together && (
            <editing.parts.SaveBar
              changes={editing.changes}
              problems={editing.problems}
              saving={editing.saving}
              onSave={editing.save}
              onDiscard={editing.discard}
            />
          )}
          {rowMenu && (
            <RowMenu
              table={table}
              target={menu?.target ?? null}
              open={menu?.open ?? false}
              onClose={() => setMenu((now) => now && { ...now, open: false })}
              onCopied={flash}
              actions={rowActions}
            >
              {menu && driver?.menu?.()}
            </RowMenu>
          )}
          {movable && (
            <MoveMenu
              target={moving?.target ?? null}
              open={moving?.open ?? false}
              at={moving ? placeOf(moving.target.id) : -1}
              last={options.rows.length - 1}
              stuck={stuck}
              onUnstick={() =>
                table.setView({ sort: [], groupBy: [], search: "", filters: [], filterGroups: [] })
              }
              onMove={(to) => {
                glide.current = true;
                if (moving) moveRow(moving.target.id, to);
              }}
              onClose={() => setMoving((now) => now && { ...now, open: false })}
            />
          )}
          {footer !== undefined
            ? footer
            : // The summary row already says how many rows there are.
              !(paging === "none" && hasSummary && !cards && !none) && <TableFooter />}
        </section>
      </CopiedContext.Provider>
    </TableContext.Provider>
  );
}
