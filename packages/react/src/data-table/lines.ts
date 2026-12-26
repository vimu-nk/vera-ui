import type { FormatSettings } from "../formatted-value/format-provider";
import { resolveLocale } from "../lib/locale";
import type { DataTableColumn } from "./types";
import {
  cellValue,
  choicesOf,
  compareValues,
  dayOf,
  isEmpty,
  isNumeric,
  labelFor,
  sortValueOf,
  typeOf,
} from "./values";

/** One row on screen. */
export interface RowLine<Row> {
  kind: "row";
  key: string;
  id: string;
  row: Row;
  /** How deep it sits inside other rows, from 0. */
  depth: number;
  /** Whether it has rows inside. */
  branch: boolean;
  open: boolean;
}

/** The heading above a group of rows. */
export interface GroupLine<Row> {
  kind: "group";
  key: string;
  /** Its value, with the values of the groups around it: "overdue/Nicola Parker". */
  path: string;
  column: DataTableColumn<Row>;
  depth: number;
  label: string;
  /** False when the rows have nothing in that column. */
  filled: boolean;
  /** One of its rows, to draw the value with. */
  sample: Row;
  /** Every matching row in the group, on every page. */
  rows: readonly Row[];
  open: boolean;
  /** True when the group started on an earlier page. */
  continued: boolean;
}

/** Holds a place while the rows inside a row are fetched. */
export interface WaitLine {
  kind: "wait";
  key: string;
  depth: number;
}

export type TableLine<Row> = RowLine<Row> | GroupLine<Row> | WaitLine;

/* Groups. */

export function isGroupable<Row>(column: DataTableColumn<Row>): boolean {
  if (column.groupable !== undefined) return column.groupable !== false;
  return !isNumeric(column) && !["sensitive", "link", "tags"].includes(typeOf(column));
}

interface GroupName {
  key: string;
  label: string;
}

/** Which group a row belongs to. Dates go by month unless the column says otherwise. */
export function groupOf<Row>(
  column: DataTableColumn<Row>,
  row: Row,
  settings: FormatSettings,
): GroupName {
  const how = column.groupable;
  if (typeof how === "function") {
    const name = how(row);
    return { key: name, label: name };
  }
  const value = cellValue(column, row);
  if (isEmpty(value)) return { key: "", label: "" };
  if (typeOf(column) === "date") {
    const day = dayOf(value, settings.timeZone);
    if (!day) return { key: "", label: "" };
    const key = day.slice(0, how === "year" ? 4 : how === "day" ? 10 : 7);
    const label = new Intl.DateTimeFormat(resolveLocale(settings.locale), {
      year: "numeric",
      month: how === "year" ? undefined : "long",
      day: how === "day" ? "numeric" : undefined,
      timeZone: "UTC",
    }).format(new Date(`${day}T00:00:00Z`));
    return { key, label };
  }
  const labels = choicesOf(column, row);
  return {
    key: labels.join("|"),
    label: labels.map((each) => labelFor(column, each, settings)).join(", "),
  };
}

interface Group<Row> {
  key: string;
  path: string;
  name: GroupName;
  column: DataTableColumn<Row>;
  depth: number;
  rows: Row[];
  /** Smaller groups inside, or nothing at the last level. */
  inside: Group<Row>[];
}

export function groupRows<Row>(
  rows: readonly Row[],
  columns: readonly DataTableColumn<Row>[],
  settings: FormatSettings,
  /** Columns whose groups run from last to first. */
  backwards: ReadonlySet<string>,
  /** A server has already put them in order. */
  keepOrder: boolean,
  depth = 0,
  above: { key: string; path: string } = { key: "", path: "" },
): Group<Row>[] {
  const column = columns[depth];
  if (!column) return [];
  const found = new Map<string, Group<Row>>();
  for (const row of rows) {
    const name = groupOf(column, row, settings);
    let group = found.get(name.key);
    if (!group) {
      const key = `${above.key}/${column.id}=${name.key}`;
      const path = above.path ? `${above.path}/${name.key}` : name.key;
      group = { key, path, name, column, depth, rows: [], inside: [] };
      found.set(name.key, group);
    }
    group.rows.push(row);
  }
  const list = [...found.values()];
  if (!keepOrder) {
    const byName = typeOf(column) === "date" || typeof column.groupable === "function";
    const place = (group: Group<Row>) =>
      byName ? group.name.key : sortValueOf(column, group.rows[0] as Row);
    const way = backwards.has(column.id) ? -1 : 1;
    list.sort((a, b) => {
      // Rows without a value come last, whichever way the groups run.
      if (!a.name.key || !b.name.key) return a.name.key ? -1 : b.name.key ? 1 : 0;
      return compareValues(place(a), place(b)) * way;
    });
  }
  for (const group of list)
    group.inside = groupRows(group.rows, columns, settings, backwards, keepOrder, depth + 1, group);
  return list;
}

/** The groups' rows in the order they are read, whether or not a group is open. */
export const ungroup = <Row>(groups: readonly Group<Row>[]): Row[] =>
  groups.flatMap((group) => (group.inside.length > 0 ? ungroup(group.inside) : group.rows));

type Entry<Row> = { heading: GroupLine<Row> } | { row: Row; under: readonly GroupLine<Row>[] };

/**
 * One page of grouped rows. Rows in closed groups take no room on a page, so closing every group
 * shows all the headings together. A group that runs onto the next page says its name again there.
 */
export function pageOfGroups<Row>(
  groups: readonly Group<Row>[],
  isOpen: (key: string) => boolean,
  from: number,
  to: number,
  /** The heading over rows that have no value. */
  notSet: string,
): { lines: ({ heading: GroupLine<Row> } | { row: Row })[]; count: number; headings: number } {
  const entries: Entry<Row>[] = [];
  const walk = (list: readonly Group<Row>[], under: readonly GroupLine<Row>[]) => {
    for (const { key, path, name, column, depth, rows, inside } of list) {
      const open = isOpen(key);
      const heading: GroupLine<Row> = {
        kind: "group",
        key,
        path,
        column,
        depth,
        label: name.label || notSet,
        filled: name.label !== "",
        sample: rows[0] as Row,
        rows,
        open,
        continued: false,
      };
      entries.push({ heading });
      if (!open) continue;
      const around = [...under, heading];
      if (inside.length > 0) walk(inside, around);
      else for (const row of rows) entries.push({ row, under: around });
    }
  };
  walk(groups, []);
  const count = entries.reduce((sum, entry) => sum + ("row" in entry ? 1 : 0), 0);
  const lines: ({ heading: GroupLine<Row> } | { row: Row })[] = [];
  let at = 0;
  let headings = 0;
  for (const entry of entries) {
    if ("heading" in entry) {
      headings += 1;
      // A heading goes with the row after it. After the last row, it stays on the last page.
      if ((at >= from && at < to) || (at === count && at === to && count > 0)) lines.push(entry);
      continue;
    }
    if (at >= from && at < to) {
      if (lines.length === 0)
        lines.push(...entry.under.map((heading) => ({ heading: { ...heading, continued: true } })));
      lines.push(entry);
    }
    at += 1;
  }
  return { lines, count, headings };
}

/* Rows inside rows. */

export interface RowTree<Row> {
  /** The rows inside a row that pass the filters, sorted like the rest. */
  inside: (row: Row) => readonly Row[];
  /** Every matching row, with the ones inside right after the row that holds them. */
  flat: readonly Row[];
}

export function growTree<Row>(
  tops: readonly Row[],
  children: (row: Row) => readonly Row[] | null | undefined,
  /** Whether a row passes by itself. Null when nothing is filtered. */
  test: ((row: Row) => boolean) | null,
  compare: ((a: Row, b: Row) => number) | null,
): RowTree<Row> {
  const kept = new Map<Row, readonly Row[]>();
  const flat: Row[] = [];
  /** Whether the row or anything inside it passes. `given` means a row above already did. */
  const passes = (row: Row): boolean =>
    !test || test(row) || (children(row) ?? []).some((child) => passes(child));
  const walk = (row: Row, given: boolean) => {
    flat.push(row);
    const all = children(row) ?? [];
    if (all.length === 0) return;
    // A row that matches brings everything inside it along.
    const mine = given || !test || test(row);
    const left = mine ? [...all] : all.filter(passes);
    if (compare) left.sort(compare);
    kept.set(row, left);
    for (const child of left) walk(child, mine);
  };
  for (const row of tops) walk(row, false);
  return { inside: (row) => kept.get(row) ?? [], flat };
}

/** A row and everything inside it, at any depth. */
export function withInside<Row>(
  row: Row,
  children: ((row: Row) => readonly Row[] | null | undefined) | undefined,
): Row[] {
  const all = children?.(row) ?? [];
  return [row, ...all.flatMap((child) => withInside(child, children))];
}
