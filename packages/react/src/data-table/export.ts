import type { FormatSettings } from "../formatted-value/format-provider";
import { type DateValue, isDayOnly, readDate, toDay } from "../lib/time";
import { wordsFor } from "../lib/words";
import type { DataTableColumn } from "./types";
import { cellValue, choicesOf, isEmpty, labelFor, NUMERIC, numberFormat, typeOf } from "./values";
import { exportWords } from "./words";

/** "Earnings: Basic", so a header still makes sense away from the heading above it. */
export const fullHeader = <Row>(column: DataTableColumn<Row>): string =>
  column.headerGroup ? `${column.headerGroup}: ${column.header}` : column.header;

/** Sensitive values stay out of files unless a column says otherwise. */
export const isExportable = <Row>(column: DataTableColumn<Row>): boolean =>
  column.exportable ?? typeOf(column) !== "sensitive";

/**
 * Text that a spreadsheet would run as a formula gets a ' in front, as OWASP advises, so a file
 * of names people typed cannot run anything. Plain numbers and phone numbers are left alone.
 */
export function safeCell(text: string): string {
  if (!/^[=+\-@\t\r]/.test(text)) return text;
  if (/^[+-]?[\d\s().,-]*\d[\d\s().,-]*$/.test(text)) return text;
  return `'${text}`;
}

export const quoteCell = (text: string): string =>
  /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;

/** "2026-12-18 15:12" where the person is: a spreadsheet reads it as a date. */
function dateText(value: DateValue, timeZone?: string): string {
  if (isDayOnly(value)) return value;
  const date = readDate(value);
  if (Number.isNaN(date.getTime())) return "";
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(date);
  return `${toDay(date, timeZone)} ${time}`;
}

/** Rows as plain text cells, numbers as numbers, with units and time zones in the header. */
export function toCells<Row>(
  columns: readonly DataTableColumn<Row>[],
  rows: readonly Row[],
  settings: FormatSettings = {},
): string[][] {
  const zone = settings.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const parts = columns.filter(isExportable).flatMap((column) => {
    const type = typeOf(column);
    const mixed = type === "money" && typeof column.currency === "function";
    const timed =
      type === "date" &&
      rows.some((row) => {
        const value = cellValue(column, row);
        return !isEmpty(value) && !isDayOnly(value);
      });
    const note =
      type === "money" && !mixed
        ? (column.currency ?? settings.currency)
        : type === "unit"
          ? column.unit?.replaceAll("-", " ")
          : timed
            ? zone
            : undefined;
    const main = {
      header: note ? `${fullHeader(column)} (${note})` : fullHeader(column),
      read: (row: Row): string => {
        const value = cellValue(column, row);
        if (isEmpty(value)) return "";
        if (NUMERIC.has(type)) return String(Number(value));
        if (type === "date") return dateText(value as DateValue, zone);
        return safeCell(
          choicesOf(column, row)
            .map((each) => labelFor(column, each, settings))
            .join("; "),
        );
      },
    };
    return mixed
      ? [
          main,
          {
            header: wordsFor("export", exportWords, settings).currencyOf(column.header),
            read: (row: Row) => numberFormat(column, row).currency ?? "",
          },
        ]
      : [main];
  });
  return [
    parts.map((part) => safeCell(part.header)),
    ...rows.map((row) => parts.map((part) => part.read(row))),
  ];
}

/** A CSV file that opens cleanly in Excel, Google Sheets and Numbers. */
export function toCsv<Row>(
  columns: readonly DataTableColumn<Row>[],
  rows: readonly Row[],
  settings?: FormatSettings,
): string {
  // The first character tells Excel that the file is UTF-8, so $ and é survive.
  return `\uFEFF${toCells(columns, rows, settings)
    .map((cells) => cells.map(quoteCell).join(","))
    .join("\r\n")}\r\n`;
}

const inHtml = (text: string): string =>
  text.replace(/[&<>"]/g, (each) => `&#${each.charCodeAt(0)};`);

/**
 * Copies cells so they paste into the cells of a spreadsheet, and as a table into an email or a
 * document. Resolves to false when the browser says no.
 */
export async function copyCells(cells: readonly (readonly string[])[]): Promise<boolean> {
  const flat = cells.map((row) => row.map((cell) => cell.replace(/[\t\r\n]+/g, " ")));
  const text = flat.map((row) => row.join("\t")).join("\n");
  const html = `<table>${flat
    .map((row) => `<tr>${row.map((cell) => `<td>${inHtml(cell)}</td>`).join("")}</tr>`)
    .join("")}</table>`;
  try {
    if (typeof ClipboardItem === "undefined" || !navigator.clipboard.write)
      await navigator.clipboard.writeText(text);
    else
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/plain": new Blob([text], { type: "text/plain" }),
          "text/html": new Blob([html], { type: "text/html" }),
        }),
      ]);
    return true;
  } catch {
    return false;
  }
}

export function downloadText(text: string, name: string, type = "text/csv;charset=utf-8"): void {
  downloadFile(new Blob([text], { type }), name);
}

export function downloadFile(file: Blob, name: string): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
