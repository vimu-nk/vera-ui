import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FormatSettings } from "../formatted-value/format-provider";
import type { DataTableColumn } from "./types";
import { cellValue, isEmpty, isNumeric, labelFor, textOf, typeOf } from "./values";

/** More rows than this on the page are only measured when the data itself changes. */
const FEW = 100;
/** The longest text is not always the widest, so a few compete. */
const TRIES = 3;

/** The texts in a column that could be its widest, found without formatting every one. */
function longest<Row>(
  column: DataTableColumn<Row>,
  rows: readonly Row[],
  settings: FormatSettings,
): string[] {
  const type = typeOf(column);
  if (column.cell || type === "date" || type === "tags" || type === "progress") return [];
  if (type === "boolean" || type === "sensitive") return [];
  if (isNumeric(column)) {
    // The largest and the smallest number have the most digits.
    let low: Row | undefined;
    let high: Row | undefined;
    let least = Number.POSITIVE_INFINITY;
    let most = Number.NEGATIVE_INFINITY;
    for (const row of rows) {
      const raw = cellValue(column, row);
      if (isEmpty(raw)) continue;
      const value = Number(raw);
      if (value < least) [least, low] = [value, row];
      if (value > most) [most, high] = [value, row];
    }
    return [low, high].flatMap((row) => (row ? [textOf(column, row, settings)] : []));
  }
  const top: string[] = [];
  for (const row of rows) {
    const raw = cellValue(column, row);
    if (isEmpty(raw)) continue;
    const text = column.options ? labelFor(column, String(raw)) : String(raw);
    const at = top.findIndex((each) => text.length > each.length);
    if (at < 0 && top.length >= TRIES) continue;
    if (top.includes(text)) continue;
    top.splice(at < 0 ? top.length : at, 0, text);
    if (top.length > TRIES) top.pop();
  }
  return top;
}

export interface NaturalOptions<Row> {
  table: RefObject<HTMLTableElement | null>;
  columns: readonly DataTableColumn<Row>[];
  /** Every row there is, so a column does not change width from page to page. */
  rows: readonly Row[];
  /** The rows drawn on the page. */
  shown: readonly Row[];
  settings: FormatSettings;
  /** The color rules: their icons need room too. */
  marks: unknown;
  /** False while there is nothing to measure. */
  ready: boolean;
}

/**
 * How wide each column must be to show its longest value in full. The browser lays out the rows
 * on the page once at their own width, which is right for pictures, icons and cells of any kind.
 * Longer text on other pages is added to that. Columns only grow, so paging never makes them jump.
 */
export function useNaturalWidths<Row extends object>({
  table,
  columns,
  rows,
  shown,
  settings,
  marks,
  ready,
}: NaturalOptions<Row>): ReadonlyMap<string, number> {
  const [widths, setWidths] = useState<ReadonlyMap<string, number>>(new Map());
  const [fonts, setFonts] = useState(0);
  useEffect(() => {
    // Text measured before its typeface arrives is measured again.
    if (!document.fonts || document.fonts.status === "loaded") return;
    let gone = false;
    document.fonts.ready.then(() => !gone && setFonts((n) => n + 1));
    return () => {
      gone = true;
    };
  }, []);

  const last = useRef<{
    rows: unknown;
    columns: unknown;
    marks: unknown;
    fonts: number;
    seen: WeakSet<object>;
  }>({
    rows: null,
    columns: null,
    marks: null,
    fonts: 0,
    seen: new WeakSet(),
  });
  useLayoutEffect(() => {
    const el = table.current;
    if (!ready || !el) return;
    const was = last.current;
    const same =
      was.rows === rows && was.columns === columns && was.marks === marks && was.fonts === fonts;
    if (same && (shown.length > FEW || shown.every((row) => was.seen.has(row)))) return;
    const seen = same ? was.seen : new WeakSet<object>();
    for (const row of shown) seen.add(row);
    last.current = { rows, columns, marks, fonts, seen };

    const cell = el.querySelector("tbody [data-column]");
    const drawn = measure(el);
    const pen = document.createElement("canvas").getContext("2d");
    if (pen && cell) pen.font = getComputedStyle(cell).font;
    const widest = (texts: readonly string[]) =>
      texts.reduce((most, text) => Math.max(most, pen?.measureText(text).width ?? 0), 0);
    for (const column of columns) {
      const width = drawn.get(column.id);
      if (width === undefined || rows.length <= shown.length) continue;
      const more =
        widest(longest(column, rows, settings)) - widest(longest(column, shown, settings));
      if (more > 0) drawn.set(column.id, Math.ceil(width + more));
    }
    setWidths((before) => {
      const grown = [...drawn].filter(([id, width]) => width > (before.get(id) ?? 0));
      return grown.length > 0 ? new Map([...before, ...grown]) : before;
    });
  }, [table, columns, rows, shown, settings, marks, ready, fonts]);
  return widths;
}

/** Lays the table out at its natural width, reads each column, and puts everything back. */
export function measure(el: HTMLTableElement): Map<string, number> {
  const cols = [...el.querySelectorAll<HTMLElement>("col[data-column]")];
  const { parentElement: holder } = el;
  const old = [el.style.tableLayout, el.style.width, holder?.style.minHeight ?? ""] as const;
  const widths = cols.map((col) => col.style.width);
  // Rows can get shorter for a moment, and the page must not scroll because of it.
  if (holder) holder.style.minHeight = `${holder.offsetHeight}px`;
  el.dataset.measuring = "";
  el.style.tableLayout = "auto";
  el.style.width = "max-content";
  for (const col of cols) col.style.width = "1px";
  const found = new Map(
    [...el.querySelectorAll<HTMLElement>("thead [data-column]")].map((head) => [
      head.dataset.column ?? "",
      // One more pixel, because browsers round text to parts of a pixel.
      Math.ceil(head.getBoundingClientRect().width) + 1,
    ]),
  );
  delete el.dataset.measuring;
  [el.style.tableLayout, el.style.width] = old;
  if (holder) holder.style.minHeight = old[2];
  cols.forEach((col, i) => {
    col.style.width = widths[i] ?? "";
  });
  return found;
}
