import { readDay, readNumber } from "../data-table/edit-values";
import { dateFormatFor } from "../date-picker/date-picker";
import { resolveLocale } from "../lib/locale";
import type { importStepsWords } from "./words";

export interface ImportChoice {
  value: string;
  label: string;
  /** Other ways people write it: "HR" for Human Resources. */
  aliases?: readonly string[];
}

export interface ImportField {
  id: string;
  /** In Title Case: "Employee ID". */
  label: string;
  /** Every row needs one, and so does the file. */
  required?: boolean;
  /** Other names its column may have: "Staff No", "Payroll Number". */
  aliases?: readonly string[];
  /** What the cells hold. Numbers and dates are read the way people write them. @default "text" */
  type?: "text" | "number" | "date" | "email" | "choice";
  /** For `type="choice"`. */
  options?: readonly ImportChoice[];
  /** No two rows can have the same one. */
  unique?: boolean;
  /** Your own check. Gets the value as it will be imported. */
  validate?: (value: unknown, row: Record<string, unknown>) => string | null | undefined;
  /** For the template people download: "E-1042". */
  example?: string;
}

/** Which part of a date comes first in the file: 31/12/2026, 12/31/2026 or 2026-12-31. */
export type DateOrder = "day" | "month" | "year";

/** What goes where: for each column of the file, the id of a field, or null to leave it out. */
export type ColumnMap = readonly (string | null)[];

export interface CheckedRow {
  /** Its place in the file, from 0, without the row of names. */
  at: number;
  /** As written in the file, or as fixed by hand. */
  text: Record<string, string>;
  values: Record<string, unknown>;
  problems: Record<string, string>;
}

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Finds the field for each column by its name, and by what is in it when the name says nothing. */
export function matchColumns(
  names: readonly string[],
  samples: readonly (readonly string[])[],
  fields: readonly ImportField[],
): (string | null)[] {
  const score = (column: number, field: ImportField): number => {
    const name = plain(names[column] ?? "");
    const words = [field.label, field.id, ...(field.aliases ?? [])].map(plain);
    if (name && words.includes(name)) return 3;
    if (
      name.length > 2 &&
      words.some((w) => w.length > 2 && (w.includes(name) || name.includes(w)))
    )
      return 2;
    const cells = (samples[column] ?? []).filter(Boolean);
    if (cells.length === 0) return 0;
    // Some cells may be wrong, and that is what the next step is for.
    const most = (fits: (cell: string) => boolean) => cells.filter(fits).length >= cells.length / 2;
    if (field.type === "email" && most((cell) => EMAIL.test(cell))) return 1;
    if (field.type === "choice" && most((cell) => Boolean(findChoice(field, cell)))) return 1;
    return 0;
  };
  const found: (string | null)[] = names.map(() => null);
  const pairs = names
    .flatMap((_, column) =>
      fields.map((field) => ({ column, field, points: score(column, field) })),
    )
    .filter((pair) => pair.points > 0)
    .sort((a, b) => b.points - a.points);
  const taken = new Set<string>();
  for (const { column, field } of pairs) {
    if (found[column] !== null || taken.has(field.id)) continue;
    found[column] = field.id;
    taken.add(field.id);
  }
  return found;
}

/** The choice a cell means, however it is written. */
export function findChoice(field: ImportField, text: string): ImportChoice | undefined {
  const wanted = plain(text);
  return field.options?.find((option) =>
    [option.label, option.value, ...(option.aliases ?? [])].some((word) => plain(word) === wanted),
  );
}

/** The closest choice to a word with a slip in it, to suggest: "Finanace" is Finance. */
export function closestChoice(field: ImportField, text: string): ImportChoice | undefined {
  const wanted = plain(text);
  let best: { option: ImportChoice; far: number } | undefined;
  for (const option of field.options ?? []) {
    const far = distance(wanted, plain(option.label));
    if (!best || far < best.far) best = { option, far };
  }
  return best && best.far <= Math.max(1, Math.floor(wanted.length / 3)) ? best.option : undefined;
}

/** How many letters to change to get from one word to the other. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1)
      next[j] = Math.min(
        (row[j] ?? 0) + 1,
        (next[j - 1] ?? 0) + 1,
        (row[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    row = next;
  }
  return row[b.length] ?? 0;
}

/** What comes first in a date with slashes where people read this language. */
export const usualOrder = (locale?: string): "day" | "month" =>
  dateFormatFor(resolveLocale(locale)).startsWith("M") ? "month" : "day";

/**
 * How dates are written in a column. `sure` is false when every one could be read both ways, such
 * as 03/04/2026, and then only a person can tell.
 */
export function dateOrderOf(
  cells: readonly string[],
  locale?: string,
): { order: DateOrder; sure: boolean } {
  let numbers = 0;
  for (const cell of cells) {
    const parts = /^(\d{1,4})[./\-\s](\d{1,2})[./\-\s](\d{1,4})/.exec(cell.trim());
    if (!parts) continue;
    if ((parts[1] ?? "").length === 4) return { order: "year", sure: true };
    numbers += 1;
    if (Number(parts[1]) > 12) return { order: "day", sure: true };
    if (Number(parts[2]) > 12) return { order: "month", sure: true };
  }
  return { order: usualOrder(locale), sure: numbers === 0 };
}

const PATTERNS: Record<DateOrder, string> = {
  day: "dd/MM/yyyy",
  month: "MM/dd/yyyy",
  year: "yyyy-MM-dd",
};

/** Turns what a cell says into a value, or says what is wrong with it. */
export function readCell(
  field: ImportField,
  text: string,
  order: DateOrder,
  words: typeof importStepsWords,
  locale?: string,
): { value: unknown } | { problem: string } {
  const cell = text.trim();
  if (!cell) return field.required ? { problem: words.missing(field.label) } : { value: null };
  if (field.type === "number") {
    const value = readNumber(cell, locale);
    return value === null ? { problem: words.notNumber(cell) } : { value };
  }
  if (field.type === "date") {
    // Spreadsheets like to shorten the year: 31/12/26.
    const whole = cell.replace(
      /^(\d{1,2}[./-]\d{1,2}[./-])(\d{2})$/,
      (_, day, year) => `${day}20${year}`,
    );
    const value = readDay(whole, PATTERNS[order]);
    return value === null ? { problem: words.notDate(cell) } : { value };
  }
  if (field.type === "email")
    return EMAIL.test(cell) ? { value: cell } : { problem: words.notEmail(cell) };
  if (field.type === "choice") {
    const choice = findChoice(field, cell);
    return choice ? { value: choice.value } : { problem: words.notChoice(cell) };
  }
  return { value: cell };
}

export interface CheckOptions {
  rows: readonly (readonly string[])[];
  map: ColumnMap;
  fields: readonly ImportField[];
  /** What people typed instead, by row and field. */
  fixes: Readonly<Record<number, Record<string, string>>>;
  orders: Readonly<Record<string, DateOrder>>;
  /** Rows people left out do not count when looking for the same value twice. */
  skipped: ReadonlySet<number>;
  /** The first line of data in the file, to say "the same as row 14". */
  firstLine: number;
  words: typeof importStepsWords;
  locale?: string;
}

/** Reads every row of the file and finds everything that is wrong with it. */
export function checkRows({
  rows,
  map,
  fields,
  fixes,
  orders,
  skipped,
  firstLine,
  words,
  locale,
}: CheckOptions): CheckedRow[] {
  const columnOf = new Map(map.map((id, column) => [id, column] as const));
  const used = fields.filter((field) => columnOf.has(field.id));
  const seen = new Map<string, number>();
  return rows.map((cells, at) => {
    const row: CheckedRow = { at, text: {}, values: {}, problems: {} };
    for (const field of used) {
      const text = fixes[at]?.[field.id] ?? cells[columnOf.get(field.id) ?? -1] ?? "";
      row.text[field.id] = text;
      const read = readCell(field, text, orders[field.id] ?? usualOrder(locale), words, locale);
      if ("problem" in read) row.problems[field.id] = read.problem;
      else row.values[field.id] = read.value;
    }
    for (const field of used) {
      const value = row.values[field.id];
      if (row.problems[field.id] || value === null || value === undefined) continue;
      const wrong = field.validate?.(value, row.values);
      if (wrong) row.problems[field.id] = wrong;
      else if (field.unique && !skipped.has(at)) {
        const key = `${field.id}:${String(value).toLowerCase()}`;
        const first = seen.get(key);
        if (first === undefined) seen.set(key, at);
        else row.problems[field.id] = words.sameAsRow(first + firstLine, field.label);
      }
    }
    return row;
  });
}

export interface RepeatedProblem {
  field: ImportField;
  /** What the cells say: "Finanace". */
  text: string;
  rows: number[];
}

/** Words that are not in the list, together, so each one is fixed once for all its rows. */
export function repeatedProblems(
  rows: readonly CheckedRow[],
  fields: readonly ImportField[],
): RepeatedProblem[] {
  const groups = new Map<string, RepeatedProblem>();
  for (const field of fields) {
    if (field.type !== "choice") continue;
    for (const row of rows) {
      const text = row.text[field.id]?.trim();
      if (!row.problems[field.id] || !text) continue;
      const key = `${field.id}:${plain(text)}`;
      const group = groups.get(key) ?? { field, text, rows: [] };
      group.rows.push(row.at);
      groups.set(key, group);
    }
  }
  return [...groups.values()].sort((a, b) => b.rows.length - a.rows.length);
}
