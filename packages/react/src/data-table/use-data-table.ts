import {
  columnOrderingFeature,
  columnPinningFeature,
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { FormatSettings } from "../formatted-value/format-provider";
import { useFormat } from "../formatted-value/format-provider";
import { useWords } from "../lib/use-words";
import type { CellEditing } from "./cell-editing";
import { applyEdit } from "./edit-values";
import { asksSomething, completeGroups, isComplete, matcher, type RowQuestion } from "./filters";
import { highlighter, isRuleComplete, type RowHighlights } from "./highlights";
import { groupRows, growTree, pageOfGroups, type TableLine, ungroup, withInside } from "./lines";
import type {
  DataTableColumn,
  FilterField,
  HighlightRule,
  TableFilter,
  TableFilterGroup,
  TableQuery,
  TableSort,
  TableView,
} from "./types";
import { choicesOf, compareValues, sortValueOf } from "./values";
import { cleanView, defaultView, viewChanges, viewFromText, viewToText } from "./view";
import { cellWords, dataTableWords } from "./words";

/** Only what the table uses is registered, so the engine stays small. */
const features = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnVisibilityFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
});

const EVERYTHING = 1_000_000_000;
const NOTHING: readonly never[] = [];

export interface DataTableServer {
  /** How many rows match on the server. Leave out when counting is too slow. */
  total?: number;
  /** Whether there is another page, when `total` is not known. */
  hasNext?: boolean;
  /**
   * Called at the start and whenever people search, filter, sort or change page. Load those
   * rows and pass them back as `rows`. Typing waits a moment, so each letter is not a request.
   */
  onQuery: (query: TableQuery) => void;
  /** How many rows have each value, for quick filters: `{ status: { overdue: 12 } }`. */
  counts?: Readonly<Record<string, Readonly<Record<string, number>>>>;
  /** Ready-made summary numbers for all matching rows, by column id. */
  summaries?: Readonly<Record<string, number>>;
  /**
   * What each group holds on every page, when rows are grouped: by the group's value, or by both
   * values joined with "/" for a group inside a group. `{ overdue: { count: 12 } }`.
   */
  groups?: Readonly<
    Record<string, { count?: number; summaries?: Readonly<Record<string, number>> }>
  >;
}

export interface DataTableOptions<Row extends object> {
  /** The records, one object for each row. */
  rows: readonly Row[];
  /** Keep them outside the component, or in `useMemo`. */
  columns: readonly DataTableColumn<Row>[];
  /** A steady id for a row. @default the row's `id` */
  getRowId?: (row: Row) => string;
  /** What the rows are, in lowercase: `["invoice", "invoices"]`. @default ["row", "rows"] */
  noun?: readonly [one: string, many: string];
  /**
   * More things to filter by that are not columns on screen: "Days Late", "My Invoices". Each
   * reads its own `value` from the row. Keep them outside the component, or in `useMemo`.
   */
  filterFields?: readonly FilterField<Row>[];
  /** How it starts: sorting, hidden and pinned columns, density. Reset comes back to this. */
  initialView?: Partial<TableView>;
  /** Called when people sort, filter, move a column or change anything else, to save it. */
  onViewChange?: (view: TableView) => void;
  /** Keeps the view in the page address under this name, so a link opens the same view. */
  urlParam?: string;
  /**
   * `pages` for most tables, `more` for a Load More button, `scroll` for smooth scrolling
   * through thousands of rows, `none` to show them all. @default "pages"
   */
  paging?: "pages" | "more" | "scroll" | "none";
  /** How many rows people can put on a page. @default [25, 50, 100] */
  pageSizes?: readonly number[];
  /** Lets the server search, filter, sort and page instead of the browser. */
  server?: DataTableServer;
  loading?: boolean;
  /** What went wrong, in a sentence. */
  error?: string | null;
  /** Adds a Try Again button to the error. */
  onRetry?: () => void;
  /** Lets people choose rows. A function decides row by row. */
  selectable?: boolean | ((row: Row) => boolean);
  /** `one` for picking a single row, such as a delivery slot. @default "many" */
  selectionMode?: "many" | "one";
  /** The ids of the rows that are chosen at first. */
  initialSelection?: readonly string[];
  /** Called with the chosen rows each time that changes. */
  onSelectionChange?: (ids: readonly string[], rows: readonly Row[]) => void;
  /** The rows inside a row, for a chart of accounts or a parts list. Keep it outside the component. */
  getChildren?: (row: Row) => readonly Row[] | null | undefined;
  /** Says a row has rows inside that are not here yet. Fetch them in `onUnfold`. */
  hasChildren?: (row: Row) => boolean;
  /** Called when a row is opened whose rows are not here yet. */
  onUnfold?: (row: Row) => void;
  /** Which rows show the rows inside them at first. @default "none" */
  unfolded?: "all" | "none" | readonly string[];
  /** Whether groups are open at first. @default true */
  groupsOpen?: boolean;
  /** Colors rows or cells when something is true. Keep them outside the component. */
  highlights?: readonly HighlightRule<Row>[];
  /** From `useCellEditing`. People can then change the columns that have `edit`. */
  editing?: CellEditing<Row>;
  /** Live data: new rows wait behind a "3 New Rows" button, so nothing moves by itself. */
  holdNewRows?: boolean;
}

export interface TableSelection<Row> {
  /** Whether people choose many rows or one. */
  mode: "many" | "one";
  /** How many rows are chosen. */
  count: number;
  /** How many matching rows can be chosen, on every page. Undefined when the server has not said. */
  available: number | undefined;
  /** True when it stands for every matching row, including those the browser has not loaded. */
  everything: boolean;
  /** The ids of the chosen rows. */
  ids: readonly string[];
  /** The chosen rows this browser knows. */
  rows: readonly Row[];
  /** Whether this row is chosen. */
  has: (id: string) => boolean;
  /** Whether only some of the rows inside a row are chosen. */
  some: (id: string) => boolean;
  /** Whether this row may be chosen. */
  can: (row: Row) => boolean;
  /** `range` also takes every row since the last one, as Shift does. */
  toggle: (id: string, on: boolean, range?: boolean) => void;
  /** Whether the rows on this page are chosen. */
  page: "none" | "some" | "all";
  /** Chooses every row on this page, or none. */
  togglePage: (on: boolean) => void;
  /** Chooses or clears these rows. */
  toggleRows: (rows: readonly Row[], on: boolean) => void;
  /** Chooses every matching row, on every page. */
  selectEverything: () => void;
  /** Leaves nothing chosen. Call it when the work is done. */
  clear: () => void;
}

/** The filter that hides the most rows, and how many would show without it. */
export interface TableBlame {
  filter: TableFilter | TableFilterGroup | "search";
  count: number;
}

export interface DataTableState<Row extends object> {
  options: DataTableOptions<Row>;
  settings: FormatSettings;
  noun: readonly [one: string, many: string];
  /** All columns, and the ones on screen in order, with pinned ones at the ends. */
  columns: readonly DataTableColumn<Row>[];
  visibleColumns: readonly DataTableColumn<Row>[];
  /** Everything people can filter by: the columns, then the extra filter fields. */
  fields: readonly DataTableColumn<Row>[];
  column: (id: string) => DataTableColumn<Row> | undefined;
  /** The first column: it names the row. */
  titleColumn: DataTableColumn<Row> | undefined;
  rowId: (row: Row) => string;

  view: TableView;
  initialView: TableView;
  setView: (change: Partial<TableView> | ((view: TableView) => Partial<TableView>)) => void;
  resetView: () => void;
  /** Whether any filter or search is hiding rows. */
  filtered: boolean;
  setFilter: (filter: TableFilter) => void;
  removeFilter: (column: string) => void;
  /** Adds a group, or changes the one with the same id. A group without filters goes away. */
  setFilterGroup: (group: TableFilterGroup) => void;
  removeFilterGroup: (id: string) => void;
  clearFilters: () => void;
  /** Sorts by a column; `add` keeps the columns already sorted. No direction stops sorting by it. */
  sortBy: (id: string, direction: "asc" | "desc" | null, add?: boolean) => void;
  moveColumn: (id: string, by: -1 | 1) => void;
  /** Puts a column at a place among the visible columns it can trade with. */
  placeColumn: (id: string, to: number) => void;
  /** The visible columns a column can trade places with: those pinned to the same side. */
  zoneOf: (id: string) => readonly string[];
  pinColumn: (id: string, side: "start" | "end" | null) => void;
  hideColumn: (id: string, hidden: boolean) => void;

  /** What is on screen, in order: rows, and the headings of groups. */
  lines: readonly TableLine<Row>[];
  /** The rows on screen, in order. */
  pageRows: readonly Row[];
  /** Every row that passes the filters, in order. With a server, the rows it sent. */
  matchedRows: readonly Row[];
  /** Every row, whatever people search or filter for. */
  allRows: readonly Row[];
  /** How many rows pass the filters. Undefined when the server has not counted. */
  matchedCount: number | undefined;
  /** How many rows are shared out over the pages. Rows in closed groups take no room. */
  pageable: number | undefined;
  /** How many groups there are. 0 when the rows are not grouped. */
  groups: number;
  /** Groups by these columns, the widest first. An empty list stops grouping. */
  setGroupBy: (columns: readonly string[]) => void;
  toggleGroup: (key: string) => void;
  openAllGroups: (open: boolean) => void;
  /** Whether a GroupBy is there to choose a column with. */
  canGroup: boolean;
  setCanGroup: (can: boolean) => void;
  /** True when rows can hold rows. */
  nested: boolean;
  unfold: (id: string, open?: boolean) => void;
  /** A row by its id, wherever it is. */
  rowById: (id: string) => Row | undefined;
  /** The row with the changes people have made to it, saved or not. */
  current: (row: Row) => Row;
  highlight: ((row: Row) => RowHighlights | undefined) | null;
  /** How many rows there are before filtering, when known. */
  total: number | undefined;
  page: number;
  setPage: (page: number) => void;
  hasMore: boolean;

  selection: TableSelection<Row>;
  expanded: ReadonlySet<string>;
  toggleExpanded: (id: string, open?: boolean) => void;

  /** How many rows are waiting behind the New Rows button. */
  waiting: number;
  showWaiting: () => void;
  /** Rows that have just come in, to flash once. */
  fresh: ReadonlySet<string>;

  /** How many matching rows have each value, ignoring any filter on that column. */
  countsFor: (column: string) => ReadonlyMap<string, number>;
  blame: () => TableBlame | null;

  /** True while it is drawn as cards on a narrow screen. */
  cards: boolean;
  /** True while the table has about the room of a phone, as cards or not. */
  narrow: boolean;
  setLayout: (narrow: boolean, cards: boolean) => void;
  /** The column whose filter is open for editing in the Filter Bar. */
  editing: string | null;
  setEditing: (column: string | null) => void;
  /** Whether a Filter Bar is there to edit filters in. */
  canFilter: boolean;
  setCanFilter: (can: boolean) => void;
}

const EMPTY_SET: ReadonlySet<string> = new Set();

function readUrl(param: string | undefined): string | null {
  if (!param || typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(param);
}

/**
 * Holds everything a Data Table knows: the rows, the view people arranged, the page and the
 * selection. Pass the result to `<DataTable table={table}>`; every part inside reads from it.
 */
export function useDataTable<Row extends object>(
  options: DataTableOptions<Row>,
): DataTableState<Row> {
  const {
    rows,
    columns,
    server,
    paging = "pages",
    selectable = false,
    holdNewRows = false,
    urlParam,
    noun: givenNoun,
  } = options;
  const settings = useFormat();
  const { noun: usualNoun } = useWords("dataTable", dataTableWords);
  const { notSet } = useWords("cells", cellWords);
  const noun = givenNoun ?? usualNoun;
  const latest = useRef(options);
  latest.current = options;

  const rowId = useCallback(
    (row: Row): string =>
      latest.current.getRowId?.(row) ?? String((row as Record<string, unknown>).id),
    [],
  );

  // The view.
  const extra = options.filterFields;
  const fields = useMemo<readonly DataTableColumn<Row>[]>(
    () =>
      extra
        ? [...columns, ...extra.map((field) => ({ ...field, searchable: false, sortable: false }))]
        : columns,
    [columns, extra],
  );
  const [initialView] = useState(() => defaultView(columns, options.initialView));
  const [view, setViewState] = useState<TableView>(() => ({
    ...initialView,
    ...viewFromText(readUrl(urlParam), columns, fields),
  }));
  const [page, setPageState] = useState(1);
  const viewRef = useRef(view);
  viewRef.current = view;
  const setView = useCallback(
    (change: Partial<TableView> | ((view: TableView) => Partial<TableView>)) => {
      const patch = typeof change === "function" ? change(viewRef.current) : change;
      const next = { ...viewRef.current, ...patch };
      viewRef.current = next;
      setViewState(next);
      // A new question starts from its first page.
      if (
        ["sort", "filters", "filterGroups", "match", "search", "groupBy", "pageSize"].some(
          (key) => key in patch,
        )
      )
        setPageState(1);
      latest.current.onViewChange?.(next);
    },
    [],
  );

  useEffect(() => {
    if (!urlParam) return;
    const url = new URL(window.location.href);
    const text = viewToText(viewChanges(view, initialView));
    if ((url.searchParams.get(urlParam) ?? "") === text) return;
    if (text) url.searchParams.set(urlParam, text);
    else url.searchParams.delete(urlParam);
    window.history.replaceState(window.history.state, "", url);
  }, [urlParam, view, initialView]);

  // Live data: rows that were not there before wait to be asked for.
  const accepted = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(EMPTY_SET);
  const [acceptedAt, setAcceptedAt] = useState(0);
  const hold = holdNewRows && !server;
  // biome-ignore lint/correctness/useExhaustiveDependencies: accepting new rows recomputes it
  const [shown, waiting] = useMemo((): [readonly Row[], number] => {
    if (!hold) return [rows, 0];
    if (!accepted.current?.size) accepted.current = new Set(rows.map(rowId));
    const known = accepted.current;
    const kept = rows.filter((row) => known.has(rowId(row)));
    return kept.length === rows.length ? [rows, 0] : [kept, rows.length - kept.length];
  }, [rows, hold, rowId, acceptedAt]);
  const showWaiting = useCallback(() => {
    const known = accepted.current ?? new Set<string>();
    const all = latest.current.rows.map(rowId);
    setFresh(new Set(all.filter((id) => !known.has(id))));
    accepted.current = new Set(all);
    setAcceptedAt((n) => n + 1);
    setPageState(1);
  }, [rowId]);
  useEffect(() => {
    if (fresh.size === 0) return;
    const timer = setTimeout(() => setFresh(EMPTY_SET), 1500);
    return () => clearTimeout(timer);
  }, [fresh]);

  // Search and filters run first; the engine sorts and pages what is left.
  // Typing stays quick in a long list: the rows may follow a moment later.
  const search = useDeferredValue(view.search);
  const { filters, filterGroups, match } = view;
  const { getChildren } = options;
  const nested = Boolean(getChildren);
  /** The search and filters as a test, or nothing when every row passes. */
  const test = useMemo(() => {
    const question: RowQuestion = { search, filters, filterGroups, match };
    return server || !asksSomething(question) ? null : matcher(fields, question, settings);
  }, [server, fields, search, filters, filterGroups, match, settings]);
  const passing = useMemo(() => {
    if (!test) return shown;
    if (!getChildren) return shown.filter(test);
    // A row stays when something inside it matches, so people can see where the match lives.
    const passes = (row: Row): boolean => test(row) || (getChildren(row) ?? []).some(passes);
    return shown.filter(passes);
  }, [shown, test, getChildren]);

  const defs = useMemo(
    () =>
      columns.map((column) => ({
        id: column.id,
        accessorFn: (row: Row) => sortValueOf(column, row),
        sortFn: (
          a: { getValue: (id: string) => unknown },
          b: { getValue: (id: string) => unknown },
          id: string,
        ) => compareValues(a.getValue(id), b.getValue(id)),
        sortUndefined: "last" as const,
      })),
    [columns],
  );
  const whole = paging === "scroll" || paging === "none";
  const pageCount =
    whole || paging === "more" ? 1 : Math.max(1, Math.ceil(passing.length / view.pageSize));
  const current = server || paging === "more" ? page : Math.min(page, pageCount);
  const order = view.order;
  const engine = useTable({
    features,
    columns: defs,
    data: passing as Row[],
    getRowId: rowId,
    manualSorting: Boolean(server),
    manualPagination: Boolean(server),
    autoResetPageIndex: false,
    state: {
      sorting: useMemo(() => view.sort.map((each) => ({ ...each })), [view.sort]),
      pagination: useMemo(
        () =>
          whole
            ? { pageIndex: 0, pageSize: EVERYTHING }
            : paging === "more"
              ? { pageIndex: 0, pageSize: view.pageSize * current }
              : { pageIndex: current - 1, pageSize: view.pageSize },
        [whole, paging, current, view.pageSize],
      ),
      columnOrder: useMemo(() => [...order], [order]),
      columnVisibility: useMemo(
        () => Object.fromEntries(view.hidden.map((id) => [id, false])),
        [view.hidden],
      ),
      columnPinning: useMemo(
        () => ({ start: [...view.pinned.start], end: [...view.pinned.end] }),
        [view.pinned],
      ),
    },
  });

  const sortedModel = engine.getSortedRowModel().rows;
  const sorted = useMemo(() => sortedModel.map((row) => row.original), [sortedModel]);
  const pageModel = engine.getRowModel().rows;
  const byId = useMemo(() => new Map(fields.map((column) => [column.id, column])), [fields]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: the engine reads these from the view
  const visibleColumns = useMemo(
    () =>
      [
        ...engine.getStartVisibleLeafColumns(),
        ...engine.getCenterVisibleLeafColumns(),
        ...engine.getEndVisibleLeafColumns(),
      ]
        // What a group's heading says does not need saying again in each row.
        .filter((each) => !view.groupBy.includes(each.id) || each.id === columns[0]?.id)
        .flatMap((each) => byId.get(each.id) ?? []),
    [byId, columns, view.order, view.hidden, view.pinned, view.groupBy],
  );

  // Rows inside rows.
  const { sort } = view;
  const tree = useMemo(() => {
    if (!getChildren) return null;
    const compare = (a: Row, b: Row): number => {
      for (const { id, desc } of sort) {
        const column = byId.get(id);
        if (!column) continue;
        const [x, y] = [sortValueOf(column, a), sortValueOf(column, b)];
        if (x === undefined || y === undefined) {
          if (x === y) continue;
          return x === undefined ? 1 : -1;
        }
        const way = compareValues(x, y);
        if (way !== 0) return desc ? -way : way;
      }
      return 0;
    };
    return growTree(sorted, getChildren, test, server || sort.length === 0 ? null : compare);
  }, [getChildren, sorted, test, sort, byId, server]);
  const [folds, setFolds] = useState<{ all: boolean; other: ReadonlySet<string> }>(() => ({
    all: options.unfolded === "all",
    other: new Set(Array.isArray(options.unfolded) ? options.unfolded : []),
  }));
  const unfold = useCallback((id: string, open?: boolean) => {
    setFolds(({ all, other }) => {
      const now = other.has(id) !== all;
      if (open === now) return { all, other };
      const next = new Set(other);
      if (!next.delete(id)) next.add(id);
      return { all, other: next };
    });
  }, []);

  // Groups.
  const { groupBy } = view;
  const groups = useMemo(() => {
    const by = groupBy.flatMap((id) => columns.find((column) => column.id === id) ?? []);
    if (by.length === 0) return null;
    const backwards = new Set(sort.filter((each) => each.desc).map((each) => each.id));
    return groupRows(sorted, by, settings, backwards, Boolean(server));
  }, [groupBy, columns, sort, sorted, settings, server]);
  const [shut, setShut] = useState<{ all: boolean; other: ReadonlySet<string> }>(() => ({
    all: options.groupsOpen === false,
    other: EMPTY_SET,
  }));
  const toggleGroup = useCallback((key: string) => {
    setShut(({ all, other }) => {
      const next = new Set(other);
      if (!next.delete(key)) next.add(key);
      return { all, other: next };
    });
  }, []);
  const openAllGroups = useCallback((open: boolean) => {
    setShut({ all: !open, other: EMPTY_SET });
  }, []);
  const [canGroup, setCanGroup] = useState(false);
  const grouped = useMemo(() => {
    if (!groups) return null;
    const isOpen = (key: string) => shut.other.has(key) === shut.all;
    const all = pageOfGroups(groups, isOpen, 0, EVERYTHING, notSet);
    if (whole || server) return { ...all, page: 1 };
    const pages = Math.max(1, Math.ceil(all.count / view.pageSize));
    const at = paging === "more" ? current : Math.min(current, pages);
    const from = paging === "more" ? 0 : (at - 1) * view.pageSize;
    return { ...pageOfGroups(groups, isOpen, from, at * view.pageSize, notSet), page: at };
  }, [groups, shut, whole, server, view.pageSize, paging, current, notSet]);

  const { hasChildren } = options;
  const lines = useMemo(() => {
    const list: TableLine<Row>[] = [];
    const add = (row: Row, depth: number) => {
      const id = rowId(row);
      const inside = tree?.inside(row) ?? NOTHING;
      const waiting = inside.length === 0 && Boolean(hasChildren?.(row));
      const branch = inside.length > 0 || waiting;
      // While filtering, whatever holds a match opens by itself.
      const holds = Boolean(test) && inside.length > 0 && !test?.(row);
      const open = branch && (holds || folds.other.has(id) !== folds.all);
      list.push({ kind: "row", key: id, id, row, depth, branch, open });
      if (!open) return;
      if (waiting) list.push({ kind: "wait", key: `${id}…`, depth: depth + 1 });
      for (const child of inside) add(child, depth + 1);
    };
    if (grouped)
      for (const line of grouped.lines) {
        if ("heading" in line) list.push(line.heading);
        else add(line.row, 0);
      }
    else for (const { original } of pageModel) add(original, 0);
    return list;
  }, [grouped, pageModel, rowId, tree, folds, hasChildren, test]);
  const pageRows = useMemo(
    () => lines.flatMap((line) => (line.kind === "row" ? [line.row] : [])),
    [lines],
  );
  const matchedRows = useMemo(
    () => tree?.flat ?? (groups ? ungroup(groups) : sorted),
    [tree, groups, sorted],
  );

  // A server hears about each new question once.
  const query: TableQuery | null = server
    ? {
        page,
        pageSize: view.pageSize,
        sort: view.sort,
        filters: view.filters.filter(isComplete),
        filterGroups: completeGroups(view.filterGroups),
        match: view.match,
        search: view.search.trim(),
        groupBy: view.groupBy,
      }
    : null;
  const asked = query ? JSON.stringify(query) : "";
  const lastSearch = useRef<string | null>(null);
  useEffect(() => {
    if (!asked) return;
    const next = JSON.parse(asked) as TableQuery;
    const typing = lastSearch.current !== null && lastSearch.current !== next.search;
    lastSearch.current = next.search;
    if (!typing) {
      latest.current.server?.onQuery(next);
      return;
    }
    const timer = setTimeout(() => latest.current.server?.onQuery(next), 250);
    return () => clearTimeout(timer);
  }, [asked]);

  const everyRow = useMemo(
    () => (getChildren ? shown.flatMap((row) => withInside(row, getChildren)) : shown),
    [shown, getChildren],
  );
  const matchedCount = server ? server.total : matchedRows.length;
  const total = server ? undefined : everyRow.length;

  // Selection. Rows stay chosen across pages, and the count is always on screen.
  const { selectionMode = "many" } = options;
  const [chosen, setChosenState] = useState<ReadonlyMap<string, Row>>(() => {
    const first = new Set(options.initialSelection);
    return new Map(
      first.size === 0
        ? []
        : rows
            .flatMap((row) => withInside(row, getChildren))
            .flatMap((row) => (first.has(rowId(row)) ? [[rowId(row), row] as const] : [])),
    );
  });
  const setChosen = useCallback((next: ReadonlyMap<string, Row>) => {
    setChosenState(next);
    latest.current.onSelectionChange?.([...next.keys()], [...next.values()]);
  }, []);
  const [everything, setEverything] = useState(false);
  const lastPicked = useRef<string | null>(null);
  const can = useCallback((row: Row): boolean => {
    const rule = latest.current.selectable;
    return typeof rule === "function" ? rule(row) : Boolean(rule);
  }, []);
  // A different question means different rows, so "everything" no longer means the same thing.
  const question = JSON.stringify([
    view.search,
    view.filters.filter(isComplete),
    completeGroups(view.filterGroups),
    view.match,
  ]);
  const lastQuestion = useRef(question);
  useEffect(() => {
    if (lastQuestion.current === question) return;
    lastQuestion.current = question;
    if (everything) {
      setEverything(false);
      setChosen(new Map());
    }
  }, [question, everything, setChosen]);
  // Uses the newest copy of each chosen row, and lets go of rows that were deleted.
  const { editing: cellEditing } = options;
  const lookUp = Boolean(selectable || cellEditing || nested);
  const rowsById = useMemo(
    () =>
      lookUp
        ? new Map(
            rows.flatMap((row) => withInside(row, getChildren)).map((row) => [rowId(row), row]),
          )
        : null,
    [rows, rowId, lookUp, getChildren],
  );
  /** Which row holds a row. */
  const above = useMemo(() => {
    const found = new Map<string, Row>();
    if (!getChildren || !rowsById) return found;
    for (const row of rowsById.values())
      for (const child of getChildren(row) ?? []) found.set(rowId(child), row);
    return found;
  }, [rowsById, getChildren, rowId]);
  const chosenRows = useMemo(() => {
    if (!rowsById) return [] as Row[];
    return [...chosen].flatMap(([id, row]) => {
      const now = rowsById.get(id);
      return now ? [now] : server ? [row] : [];
    });
  }, [chosen, rowsById, server]);
  const ids = useMemo(() => chosenRows.map(rowId), [chosenRows, rowId]);
  const idSet = useMemo(() => new Set(ids), [ids]);
  const pickable = selectable ? pageRows.filter(can) : (NOTHING as readonly Row[]);
  const picked = pickable.filter((row) => everything || idSet.has(rowId(row))).length;

  const available = useMemo(
    () => (server ? matchedCount : selectable ? matchedRows.filter(can).length : 0),
    [server, matchedCount, selectable, matchedRows, can],
  );

  const put = (list: readonly Row[], on: boolean) => {
    // Leaving one out of "everything" keeps only what this browser can see.
    const next = new Map(everything ? pickable.map((row) => [rowId(row), row] as const) : chosen);
    const all = getChildren ? list.flatMap((row) => withInside(row, getChildren)) : list;
    for (const row of all) {
      if (!can(row)) continue;
      if (on) next.set(rowId(row), row);
      else next.delete(rowId(row));
    }
    // A row that holds others is chosen when all of them are.
    if (getChildren)
      for (const row of list)
        for (let up = above.get(rowId(row)); up; up = above.get(rowId(up))) {
          const inside = (getChildren(up) ?? []).filter(can);
          if (inside.every((each) => next.has(rowId(each))) && can(up)) next.set(rowId(up), up);
          else next.delete(rowId(up));
        }
    setEverything(false);
    setChosen(next);
  };
  const someInside = (id: string): boolean => {
    const row = rowsById?.get(id);
    if (!getChildren || !row || idSet.has(id)) return false;
    return withInside(row, getChildren).some((each) => idSet.has(rowId(each)));
  };
  const selection: TableSelection<Row> = {
    mode: selectionMode,
    count: everything ? (matchedCount ?? ids.length) : ids.length,
    available,
    everything,
    ids,
    rows: chosenRows,
    has: (id) => everything || idSet.has(id),
    some: someInside,
    can,
    toggle: (id, on, range = false) => {
      const at = pickable.findIndex((row) => rowId(row) === id);
      const from = range ? pickable.findIndex((row) => rowId(row) === lastPicked.current) : -1;
      lastPicked.current = id;
      if (at < 0) return;
      if (selectionMode === "one") {
        setChosen(new Map(on ? [[id, pickable[at] as Row]] : []));
        return;
      }
      put(
        from < 0
          ? pickable.slice(at, at + 1)
          : pickable.slice(Math.min(at, from), Math.max(at, from) + 1),
        on,
      );
    },
    page: picked === 0 ? "none" : picked === pickable.length ? "all" : "some",
    togglePage: (on) => put(pickable, on),
    toggleRows: put,
    selectEverything: () => {
      if (server) setEverything(true);
      else setChosen(new Map(matchedRows.filter(can).map((row) => [rowId(row), row])));
    },
    clear: () => {
      setEverything(false);
      setChosen(new Map());
      lastPicked.current = null;
    },
  };

  const givenCounts = server?.counts;
  const remote = Boolean(server);
  const countsFor = useCallback(
    (id: string): ReadonlyMap<string, number> => {
      if (remote) return new Map(Object.entries(givenCounts?.[id] ?? {}));
      const column = byId.get(id);
      const counts = new Map<string, number>();
      if (!column) return counts;
      // Counted as if this column had no filter, so each number says what choosing it would show.
      const passes = matcher(
        fields,
        { search, match, filterGroups, filters: filters.filter((each) => each.column !== id) },
        settings,
      );
      for (const row of everyRow) {
        if (!passes(row)) continue;
        for (const value of choicesOf(column, row)) counts.set(value, (counts.get(value) ?? 0) + 1);
      }
      return counts;
    },
    [remote, givenCounts, byId, fields, search, match, filters, filterGroups, settings, everyRow],
  );

  const [expanded, setExpanded] = useState<ReadonlySet<string>>(EMPTY_SET);
  const toggleExpanded = useCallback((id: string, open?: boolean) => {
    setExpanded((before) => {
      const next = new Set(before);
      if (open ?? !before.has(id)) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const [cards, setCards] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const setLayout = useCallback((thin: boolean, asCards: boolean) => {
    setNarrow(thin);
    setCards(asCards);
  }, []);
  const [editing, setEditing] = useState<string | null>(null);
  const [canFilter, setCanFilter] = useState(false);

  const setFilter = useCallback(
    (filter: TableFilter) =>
      setView(({ filters: before }) => ({
        filters: before.some((each) => each.column === filter.column)
          ? before.map((each) => (each.column === filter.column ? filter : each))
          : [...before, filter],
      })),
    [setView],
  );
  const without = (list: readonly string[], id: string) => list.filter((each) => each !== id);

  const zone = (id: string): "start" | "end" | null =>
    viewRef.current.pinned.start.includes(id)
      ? "start"
      : viewRef.current.pinned.end.includes(id)
        ? "end"
        : null;
  const listOf = (side: "start" | "end" | null): readonly string[] => {
    const { order: ids, pinned } = viewRef.current;
    return side ? pinned[side] : ids.filter((id) => zone(id) === null);
  };
  const zoneOf = (id: string) =>
    listOf(zone(id)).filter((each) => !viewRef.current.hidden.includes(each));
  const placeColumn = (id: string, to: number) => {
    const seen = zoneOf(id);
    const from = seen.indexOf(id);
    if (from < 0 || to < 0 || to >= seen.length || to === from) return;
    // Lands beside a column people can see; hidden ones keep their place next to the others.
    const side = zone(id);
    const next = without(listOf(side), id);
    next.splice(next.indexOf(seen[to] as string) + (to > from ? 1 : 0), 0, id);
    if (side) setView(({ pinned }) => ({ pinned: { ...pinned, [side]: next } }));
    else {
      // Pinned columns keep their old place in the order, for when they are unpinned.
      let i = 0;
      setView(({ order: ids }) => ({
        order: ids.map((each) => (zone(each) === null ? (next[i++] ?? each) : each)),
      }));
    }
  };

  // Changes people have made that are not in the app's own rows yet.
  const drafts = cellEditing?.drafts;
  const drafted = useMemo(() => {
    const found = new Map<Row, Row>();
    for (const [id, cells] of drafts ?? []) {
      const row = rowsById?.get(id);
      if (!row) continue;
      let next = row;
      for (const [column, draft] of cells) {
        const known = byId.get(column);
        if (known && draft.state !== "invalid") next = applyEdit(known, next, draft.value);
      }
      found.set(row, next);
    }
    return found;
  }, [drafts, rowsById, byId]);
  cellEditing?.connect({
    settings,
    row: (id) => rowsById?.get(id),
    column: (id) => byId.get(id),
  });

  const { highlights } = options;
  const { rules } = view;
  const highlight = useMemo(() => {
    const all = [...rules.filter(isRuleComplete), ...(highlights ?? [])];
    return all.length > 0 ? highlighter(all, fields, settings, everyRow) : null;
  }, [rules, highlights, fields, settings, everyRow]);
  const pageable = server ? server.total : grouped ? grouped.count : passing.length;

  return quiet({
    options,
    settings,
    noun,
    columns,
    visibleColumns,
    fields,
    column: (id) => byId.get(id),
    titleColumn: columns[0],
    rowId,

    view,
    initialView,
    setView,
    resetView: () => setView(initialView),
    filtered: asksSomething({ search, filters, filterGroups, match }),
    setFilter,
    removeFilter: (column) =>
      setView(({ filters: before }) => ({
        filters: before.filter((each) => each.column !== column),
      })),
    setFilterGroup: (group) =>
      setView(({ filterGroups: before }) => {
        const at = before.findIndex((each) => each.id === group.id);
        if (group.filters.length === 0)
          return { filterGroups: before.filter((each) => each.id !== group.id) };
        return {
          filterGroups:
            at < 0 ? [...before, group] : before.map((each, i) => (i === at ? group : each)),
        };
      }),
    removeFilterGroup: (id) =>
      setView(({ filterGroups: before }) => ({
        filterGroups: before.filter((each) => each.id !== id),
      })),
    clearFilters: () => setView({ filters: [], filterGroups: [], search: "" }),
    sortBy: (id, direction, add = false) =>
      setView(({ sort }) => {
        const next: TableSort[] = direction ? [{ id, desc: direction === "desc" }] : [];
        if (!add) return { sort: next };
        const at = sort.findIndex((each) => each.id === id);
        if (at < 0) return { sort: [...sort, ...next] };
        return { sort: [...sort.slice(0, at), ...next, ...sort.slice(at + 1)] };
      }),
    moveColumn: (id, by) => {
      const at = zoneOf(id).indexOf(id);
      if (at >= 0) placeColumn(id, at + by);
    },
    placeColumn,
    zoneOf,
    pinColumn: (id, side) =>
      setView(({ pinned }) => {
        const start = without(pinned.start, id);
        const end = without(pinned.end, id);
        return {
          pinned: {
            start: side === "start" ? [...start, id] : start,
            end: side === "end" ? [id, ...end] : end,
          },
        };
      }),
    hideColumn: (id, hide) =>
      setView(({ hidden }) => ({
        hidden: hide ? [...without(hidden, id), id] : without(hidden, id),
      })),

    lines,
    pageRows,
    matchedRows,
    allRows: everyRow,
    matchedCount,
    pageable,
    groups: grouped?.headings ?? 0,
    setGroupBy: (ids) => {
      setView({ groupBy: ids.slice(0, 2) });
      openAllGroups(latest.current.groupsOpen !== false);
    },
    toggleGroup,
    openAllGroups,
    canGroup,
    setCanGroup,
    nested,
    unfold,
    rowById: (id) => rowsById?.get(id),
    current: (row) => drafted.get(row) ?? row,
    highlight,
    total,
    page: grouped ? grouped.page : current,
    setPage: setPageState,
    hasMore: server
      ? server.total === undefined
        ? Boolean(server.hasNext)
        : rows.length < server.total
      : (paging === "more" ? view.pageSize * current : EVERYTHING) < (pageable ?? 0),

    selection,
    expanded,
    toggleExpanded,

    waiting,
    showWaiting,
    fresh,

    countsFor,
    blame: () => {
      if (server) return null;
      const active = filters.filter(isComplete);
      const sets = completeGroups(filterGroups);
      const tries: (TableFilter | TableFilterGroup | "search")[] = [
        ...active,
        ...sets,
        ...(search.trim() ? (["search"] as const) : []),
      ];
      if (tries.length < 2) return null;
      let worst: TableBlame | null = null;
      for (const filter of tries) {
        const passes = matcher(
          fields,
          {
            match,
            search: filter === "search" ? "" : search,
            filters: active.filter((each) => each !== filter),
            filterGroups: sets.filter((each) => each !== filter),
          },
          settings,
        );
        const count = everyRow.filter(passes).length;
        if (count > (worst?.count ?? 0)) worst = { filter, count };
      }
      return worst;
    },

    cards,
    narrow,
    setLayout,
    editing,
    setEditing,
    canFilter,
    setCanFilter,
  });
}

/**
 * Keeps the long lists out of `for…in`. While developing, React compares the props of whatever
 * it draws, row by row, which made each key in the search box slow with thousands of rows.
 */
function quiet<Row extends object>(table: DataTableState<Row>): DataTableState<Row> {
  for (const key of [
    "options",
    "lines",
    "pageRows",
    "matchedRows",
    "allRows",
    "selection",
  ] as const)
    Object.defineProperty(table, key, { enumerable: false });
  return table;
}

/** Applies a saved view on top of the table's starting view. */
export function applyView<Row extends object>(table: DataTableState<Row>, view: unknown): void {
  table.setView({
    ...table.initialView,
    // What people are searching for right now is not part of a saved view.
    search: table.view.search,
    ...cleanView(view, table.columns, table.fields),
  });
}
