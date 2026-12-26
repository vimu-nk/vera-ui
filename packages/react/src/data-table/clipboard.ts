import type { FormatSettings } from "../formatted-value/format-provider";
import { editorOf, editText } from "./edit-values";
import { safeCell } from "./export";
import type { DataTableColumn } from "./types";
import { cellValue, NUMERIC, textOf, typeOf } from "./values";

/** A cell as text that pastes into a spreadsheet, and back into the same column here. */
export function cellText<Row>(
  column: DataTableColumn<Row>,
  row: Row,
  settings: FormatSettings,
): string {
  // Sensitive values never leave without someone asking for them one by one.
  if (typeOf(column) === "sensitive") return "";
  const kind = editorOf(column);
  if (kind === null || kind === "custom")
    return NUMERIC.has(typeOf(column))
      ? String(cellValue(column, row) ?? "")
      : safeCell(textOf(column, row, settings));
  return safeCell(editText(column, cellValue(column, row), settings));
}

/** Reads what a spreadsheet puts on the clipboard: tabs between cells, quotes around line breaks. */
export function readCells(text: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  const body = text.replace(/\r\n?/g, "\n").replace(/\n$/, "");
  for (let i = 0; i < body.length; i++) {
    const letter = body.charAt(i);
    if (quoted) {
      if (letter !== '"') cell += letter;
      else if (body.charAt(i + 1) === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (letter === '"' && cell === "") quoted = true;
    else if (letter === "\t" || letter === "\n") {
      rows.at(-1)?.push(cell);
      cell = "";
      if (letter === "\n") rows.push([]);
    } else cell += letter;
  }
  rows.at(-1)?.push(cell);
  // The ' that keeps a spreadsheet from running text as a formula is not part of the text.
  return rows.map((row) => row.map((each) => each.replace(/^'(?=[=+\-@])/, "")));
}
