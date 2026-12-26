import type { FormatSettings } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { resolveLocale } from "../lib/locale";
import { type DateValue, formatExact, isDayOnly, readDate, toDay } from "../lib/time";
import { wordsFor } from "../lib/words";
import type { ColumnType, DataTableColumn } from "./types";
import { cellWords } from "./words";

export const NUMERIC: ReadonlySet<ColumnType> = new Set([
  "number",
  "money",
  "percent",
  "unit",
  "progress",
]);

export function typeOf<Row>(column: DataTableColumn<Row>): ColumnType {
  return column.type ?? "text";
}

export function isNumeric<Row>(column: DataTableColumn<Row>): boolean {
  return NUMERIC.has(typeOf(column));
}

export function cellValue<Row>(column: DataTableColumn<Row>, row: Row): unknown {
  return column.value ? column.value(row) : (row as Record<string, unknown>)[column.id];
}

export function isEmpty(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    value === "" ||
    (typeof value === "number" && Number.isNaN(value)) ||
    (Array.isArray(value) && value.length === 0)
  );
}

/** Every value a row has in a column, as text, for choosing among and matching. */
export function choicesOf<Row>(column: DataTableColumn<Row>, row: Row): string[] {
  const value = cellValue(column, row);
  if (isEmpty(value)) return [];
  return Array.isArray(value) ? value.map(String) : [String(value)];
}

export function labelFor<Row>(
  column: DataTableColumn<Row>,
  value: string,
  settings?: FormatSettings,
): string {
  if (typeOf(column) === "boolean") {
    const words = wordsFor("cells", cellWords, settings);
    return value === "true" ? words.yes : words.no;
  }
  return column.options?.find((option) => option.value === value)?.label ?? value;
}

/** The day a date falls on where the person is, as "2026-12-27". */
export function dayOf(value: unknown, timeZone?: string): string | null {
  if (isEmpty(value)) return null;
  if (isDayOnly(value)) return value;
  const date = readDate(value as DateValue);
  return Number.isNaN(date.getTime()) ? null : toDay(date, timeZone);
}

export function numberFormat<Row>(column: DataTableColumn<Row>, row?: Row): FormatValueOptions {
  const type = typeOf(column);
  const currency =
    typeof column.currency === "function"
      ? row === undefined
        ? undefined
        : column.currency(row)
      : column.currency;
  return {
    ...column.format,
    type: type === "money" ? "currency" : type === "percent" || type === "unit" ? type : "number",
    currency,
    unit: column.unit,
  };
}

/** What the cell says, as plain text: for search, exports and card labels. */
export function textOf<Row>(
  column: DataTableColumn<Row>,
  row: Row,
  settings: FormatSettings = {},
): string {
  const value = cellValue(column, row);
  if (isEmpty(value)) return "";
  const type = typeOf(column);
  if (type === "progress") return `${Math.round(Number(value))}%`;
  if (NUMERIC.has(type)) return formatValue(Number(value), numberFormat(column, row), settings);
  if (type === "date") return formatExact(value as DateValue, settings.locale, settings.timeZone);
  return choicesOf(column, row)
    .map((each) => labelFor(column, each, settings))
    .join(", ");
}

/** What to sort by. Nothing sorts last, whichever way the column runs. */
export function sortValueOf<Row>(
  column: DataTableColumn<Row>,
  row: Row,
): number | string | undefined {
  const value = cellValue(column, row);
  if (isEmpty(value)) return undefined;
  const type = typeOf(column);
  if (NUMERIC.has(type)) return Number(value);
  if (type === "date") {
    const at = readDate(value as DateValue).getTime();
    return Number.isNaN(at) ? undefined : at;
  }
  if (type === "boolean") return value ? 1 : 0;
  if (column.options && !Array.isArray(value)) {
    const at = column.options.findIndex((option) => option.value === String(value));
    return at < 0 ? column.options.length : at;
  }
  return choicesOf(column, row).join(", ");
}

const collators = new Map<string, Intl.Collator>();
function collator(): Intl.Collator {
  const locale = resolveLocale();
  let found = collators.get(locale);
  if (!found) {
    // "INV-9" comes before "INV-10", and é sits beside e.
    found = new Intl.Collator(locale, { numeric: true, sensitivity: "base" });
    collators.set(locale, found);
  }
  return found;
}

export function compareValues(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return collator().compare(String(a), String(b));
}

/** How each direction reads for the kind of value: "Oldest First", "A to Z". */
export function sortWords(
  type: ColumnType,
  hasOrder: boolean,
  settings?: FormatSettings,
): readonly [asc: string, desc: string] {
  const words = wordsFor("cells", cellWords, settings);
  if (type === "date") return words.sortDates;
  if (NUMERIC.has(type)) return words.sortNumbers;
  if (type === "boolean") return words.sortYesNo;
  if (hasOrder) return words.sortSteps;
  return words.sortText;
}
