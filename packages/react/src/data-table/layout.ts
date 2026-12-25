import type { CSSProperties } from "react";
import type { ColumnType, DataTableColumn, TableDensity, TableView } from "./types";
import { isNumeric, typeOf } from "./values";

const WIDTHS: Record<ColumnType, number> = {
  text: 200,
  number: 112,
  money: 144,
  percent: 104,
  unit: 120,
  date: 128,
  person: 200,
  status: 136,
  tags: 200,
  progress: 160,
  link: 200,
  boolean: 96,
  sensitive: 152,
};

/** Columns whose long values can be cut with "…", so they make good use of extra room. */
const STRETCHY: ReadonlySet<ColumnType> = new Set(["text", "person", "tags", "link", "progress"]);

export const MIN_WIDTH = 72;
/** The widest people can drag a column. */
export const MAX_WIDTH = 800;
/** The widest a column gets by itself. Longer values end in "…". */
export const MAX_CONTENT = 320;
/** Long text gives way down to here before the table scrolls sideways. */
const SHORTEST_TEXT = 160;
/** What they hold needs this much, whatever it measures: a bar has no width of its own. */
const FLOORS: Partial<Record<ColumnType, number>> = { progress: 160, sensitive: 152 };
export const SELECT_WIDTH = 44;
export const EXPAND_WIDTH = 40;
export const MOVE_WIDTH = 28;
/** How far each level of rows inside rows steps in. */
export const INDENT = 20;

export const minWidthOf = <Row>(column: DataTableColumn<Row>): number =>
  column.minWidth ?? MIN_WIDTH;

export const clampWidth = <Row>(column: DataTableColumn<Row>, width: number): number =>
  Math.round(Math.min(MAX_WIDTH, Math.max(minWidthOf(column), width)));

export const alignOf = <Row>(column: DataTableColumn<Row>): "start" | "center" | "end" =>
  column.align ?? (isNumeric(column) && typeOf(column) !== "progress" ? "end" : "start");

export interface ColumnFit {
  widths: number[];
  /** Empty room after the last column. */
  spare: number;
}

/**
 * Works out every column's width. Each is as wide as its longest value, up to a limit. When the
 * table is short of room, long text gives way first; when there is room to spare, values that
 * were cut get it, and the rest stays empty after the last column.
 */
export function fitColumns<Row>(
  columns: readonly DataTableColumn<Row>[],
  set: TableView["widths"],
  room: number,
  /** The widths that show every value in full, once measured. */
  natural: ReadonlyMap<string, number>,
  {
    needs = new Map(),
    fill = false,
  }: {
    /** Room some columns need for what is under them, such as a long total. */
    needs?: ReadonlyMap<string, number>;
    /** Shares the spare room among the columns instead of leaving it empty. */
    fill?: boolean;
  } = {},
): ColumnFit {
  // A header must fit too: about 7 px a letter, and room for the sort arrow and the menu.
  const header = (column: DataTableColumn<Row>) =>
    column.header.length * 7 + 60 + (column.help ? 24 : 0);
  /** What shows everything in the column, or a good guess before it is measured. */
  const whole = (column: DataTableColumn<Row>) =>
    Math.max(
      FLOORS[typeOf(column)] ?? 0,
      natural.get(column.id) ??
        Math.max(WIDTHS[typeOf(column)], header(column), needs.get(column.id) ?? 0),
    );
  const base = columns.map((column) => {
    const chosen = set[column.id];
    if (chosen !== undefined) return clampWidth(column, chosen);
    if (column.width !== undefined)
      return Math.max(column.width, minWidthOf(column), header(column), needs.get(column.id) ?? 0);
    return Math.max(
      Math.min(whole(column), column.maxWidth ?? MAX_CONTENT),
      minWidthOf(column),
      needs.get(column.id) ?? 0,
    );
  });
  const free = columns.map((column) => set[column.id] === undefined && column.width === undefined);
  const spare = Math.floor(room - base.reduce((sum, each) => sum + each, 0));

  if (spare < 0) {
    const slack = columns.map((column, i) => {
      if (!free[i] || !STRETCHY.has(typeOf(column))) return 0;
      const now = base[i] ?? 0;
      const least = Math.max(minWidthOf(column), header(column), Math.min(now, SHORTEST_TEXT));
      return Math.max(0, now - least);
    });
    // When that is not enough the table scrolls, and then nothing needs to be shorter.
    if (slack.reduce((sum, each) => sum + each, 0) < -spare) return { widths: base, spare: 0 };
    return { widths: share(base, slack, -spare, -1), spare: 0 };
  }

  const wanted = columns.map((column, i) =>
    free[i] && column.maxWidth === undefined ? Math.max(0, whole(column) - (base[i] ?? 0)) : 0,
  );
  const short = wanted.reduce((sum, each) => sum + each, 0);
  const given = Math.min(short, spare);
  const widths = given > 0 ? share(base, wanted, given, 1) : base;
  const left = spare - given;
  if (!fill || left === 0 || columns.length === 0) return { widths, spare: left };

  const stretchy = columns.map((column, i) => Boolean(free[i]) && STRETCHY.has(typeOf(column)));
  const takers = stretchy.some(Boolean)
    ? stretchy
    : free.some(Boolean)
      ? free
      : columns.map((_, i) => i === columns.length - 1);
  return {
    widths: share(
      widths,
      widths.map((width, i) => (takers[i] ? width : 0)),
      left,
      1,
    ),
    spare: 0,
  };
}

/** Adds or takes an amount, split by weight, in whole pixels that add up exactly. */
function share(
  widths: readonly number[],
  weights: readonly number[],
  amount: number,
  way: 1 | -1,
): number[] {
  const all = weights.reduce((sum, each) => sum + each, 0);
  const last = weights.findLastIndex((each) => each > 0);
  let done = 0;
  return widths.map((width, i) => {
    const part = i === last ? amount - done : Math.floor((amount * (weights[i] ?? 0)) / all);
    done += part;
    return width + part * way;
  });
}

/** Where a pinned cell stays while the rest scrolls. */
export interface Pin {
  side: "start" | "end";
  /** The last one before the scrolling part, which draws the shadow. */
  edge: boolean;
  style: CSSProperties;
}

/** Row heights as class names, for the three densities. App-wide compact mode takes one step off. */
export const rowHeight: Record<TableDensity, string> = {
  compact: "h-row-compact",
  standard: "h-row-short compact:h-row-compact",
  roomy: "h-row-default compact:h-row-short",
};

/** The height a row starts from, before it is measured. */
export const rowEstimate: Record<TableDensity, number> = { compact: 32, standard: 40, roomy: 48 };
