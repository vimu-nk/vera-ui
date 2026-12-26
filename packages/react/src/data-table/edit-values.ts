import { dateFormatFor, parseDate } from "../date-picker/date-picker";
import type { FormatSettings } from "../formatted-value/format-provider";
import { resolveLocale } from "../lib/locale";
import { isDayOnly } from "../lib/time";
import { wordsFor } from "../lib/words";
import type { ColumnEdit, DataTableColumn } from "./types";
import { cellValue, isEmpty, isNumeric, labelFor, textOf, typeOf } from "./values";
import { cellEditingWords, cellWords } from "./words";

/** Which editor a column gets. Null when it cannot be edited here. */
export type EditorKind = "text" | "number" | "date" | "choice" | "tags" | "switch" | "custom";

export function editorOf<Row>(column: DataTableColumn<Row>): EditorKind | null {
  if (!column.edit) return null;
  if (typeof column.edit === "object" && column.edit.control) return "custom";
  const type = typeOf(column);
  if (type === "sensitive") return null;
  if (isNumeric(column)) return "number";
  if (type === "date") return "date";
  if (type === "boolean") return "switch";
  if (type === "tags") return column.options ? "tags" : null;
  return column.options ? "choice" : "text";
}

export const editOf = <Row>(column: DataTableColumn<Row>): ColumnEdit<Row> =>
  typeof column.edit === "object" ? column.edit : {};

export const canEdit = <Row>(column: DataTableColumn<Row>, row: Row): boolean =>
  editorOf(column) !== null &&
  // A day picked here would lose the time.
  !(
    editorOf(column) === "date" &&
    !isEmpty(cellValue(column, row)) &&
    !isDayOnly(cellValue(column, row))
  ) &&
  (editOf(column).can?.(row) ?? true);

/** Percentages are kept as parts of 1 and written as "12%". */
const isPercent = <Row>(column: DataTableColumn<Row>) => typeOf(column) === "percent";
const tidy = (value: number) => Math.round(value * 1e10) / 1e10;

/** A value the way people type it: "45000.5", "12%", "2026-12-27", "Overdue". */
export function editText<Row>(
  column: DataTableColumn<Row>,
  value: unknown,
  settings: FormatSettings,
): string {
  if (isEmpty(value)) return "";
  if (isNumeric(column))
    return isPercent(column) ? `${tidy(Number(value) * 100)}%` : String(Number(value));
  if (Array.isArray(value))
    return value.map((each) => labelFor(column, String(each), settings)).join("; ");
  if (typeOf(column) === "boolean") return labelFor(column, String(Boolean(value)), settings);
  return column.options ? labelFor(column, String(value), settings) : String(value);
}

function separators(locale: string | undefined): { group: string; decimal: string } {
  const parts = new Intl.NumberFormat(resolveLocale(locale)).formatToParts(12345.6);
  const find = (type: string) => parts.find((part) => part.type === type)?.value;
  return { group: find("group") ?? ",", decimal: find("decimal") ?? "." };
}

/** Reads "$45,000.50", "1 200 kg" and an accountant's "(1,200)". Null when it is no number. */
export function readNumber(text: string, locale?: string): number | null {
  const { group, decimal } = separators(locale);
  let rest = text.trim();
  const negative = /^\(.*\)$/.test(rest) || /^[^\d]*[-−]/.test(rest);
  // Currency codes, signs and units may stand before or after, but not between the digits.
  rest = rest.replace(/^[^\d.,]+|[^\d.,]+$/g, "").replace(/[\s\u00A0\u202F']/g, "");
  if (group.trim()) rest = rest.replaceAll(group, "");
  if (decimal !== ".") rest = rest.replace(decimal, ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(rest)) return null;
  return negative ? -Number(rest) : Number(rest);
}

/** Reads a day the way it is typed here, or as "Dec 27, 2026" or "2026-12-27". */
export function readDay(text: string, pattern: string): string | null {
  const date = parseDate(text, pattern);
  return date ? dayText(date) : null;
}

const two = (n: number) => String(n).padStart(2, "0");
/** A calendar's date as a plain day. Days have no time zone. */
export const dayText = (date: Date): string =>
  `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
/** And back, for showing it in a calendar. */
export function dayDate(day: unknown): Date | undefined {
  const [y, m, d] = String(day ?? "")
    .slice(0, 10)
    .split("-")
    .map(Number);
  return y && m && d ? new Date(y, m - 1, d) : undefined;
}

export type Read = { value: unknown } | { problem: string };

/** Turns typed or pasted text into a value for the column, or says what is wrong with it. */
export function readText<Row>(
  column: DataTableColumn<Row>,
  text: string,
  settings: FormatSettings,
): Read {
  const words = wordsFor("cellEditing", cellEditingWords, settings);
  const typed = text.trim();
  if (typed === "") return { value: typeOf(column) === "tags" ? [] : null };
  switch (editorOf(column)) {
    case "number": {
      const number = readNumber(typed, settings.locale);
      if (number === null) return { problem: words.enterNumber };
      return { value: isPercent(column) ? tidy(number / 100) : number };
    }
    case "date": {
      const day = readDay(typed, dateFormatFor(resolveLocale(settings.locale)));
      return day ? { value: day } : { problem: words.enterDate };
    }
    case "switch": {
      const { yes, no } = wordsFor("cells", cellWords, settings);
      const said = typed.toLowerCase();
      if ([yes.toLowerCase(), "yes", "y", "true", "1"].includes(said)) return { value: true };
      if ([no.toLowerCase(), "no", "n", "false", "0"].includes(said)) return { value: false };
      return { problem: words.enterYesOrNo };
    }
    case "choice":
    case "tags": {
      const find = (word: string) =>
        column.options?.find((option) =>
          [option.value, option.label].some((each) => each?.toLowerCase() === word.toLowerCase()),
        )?.value;
      const parts = editorOf(column) === "tags" ? typed.split(/\s*[;,]\s*/) : [typed];
      const unknown = parts.find((word) => word && find(word) === undefined);
      if (unknown !== undefined)
        return {
          problem: words.notAChoice(
            unknown,
            (column.options ?? [])
              .slice(0, 5)
              .map((option) => option.label ?? option.value)
              .join(", "),
            (column.options?.length ?? 0) > 5,
          ),
        };
      const values = parts.filter(Boolean).map(find);
      return { value: editorOf(column) === "tags" ? values : values[0] };
    }
    default:
      return { value: typed };
  }
}

/** What is wrong with a value, in words people can act on. */
export function problemWith<Row>(
  column: DataTableColumn<Row>,
  row: Row,
  value: unknown,
  settings: FormatSettings,
): string | undefined {
  const { required, min, max, validate } = editOf(column);
  const words = wordsFor("cellEditing", cellEditingWords, settings);
  if (isEmpty(value)) {
    if (required) return words.empty(column.header);
  } else if (min !== undefined || max !== undefined) {
    const at = isNumeric(column) ? Number(value) : String(value);
    const low = min !== undefined && at < min;
    const high = max !== undefined && at > max;
    if (low || high) {
      const say = (limit: number | string) =>
        textOf({ ...column, value: () => limit }, row, settings);
      const day = isDayOnly(min ?? max);
      if (min !== undefined && max !== undefined)
        return words.between(column.header, say(min), say(max));
      if (low) return (day ? words.onOrAfter : words.atLeast)(column.header, say(min as number));
      return (day ? words.onOrBefore : words.atMost)(column.header, say(max as number));
    }
  }
  return validate?.(value, row) || undefined;
}

export const applyEdit = <Row>(column: DataTableColumn<Row>, row: Row, value: unknown): Row =>
  editOf(column).apply?.(row, value) ?? { ...row, [column.id]: value };

/** Two values that people would call the same. Nothing is nothing, however it is written. */
export const sameValue = (a: unknown, b: unknown): boolean =>
  (isEmpty(a) && isEmpty(b)) || JSON.stringify(a) === JSON.stringify(b);
