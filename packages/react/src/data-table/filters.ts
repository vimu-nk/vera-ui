import type { FormatSettings } from "../formatted-value/format-provider";
import { formatValue } from "../formatted-value/formatted-value";
import { writeCount } from "../lib/count";
import { formatExact, toDay } from "../lib/time";
import { wordsFor } from "../lib/words";
import { PERIOD_WORDS, periodDays } from "./periods";
import type {
  DataTableColumn,
  DatePeriod,
  FilterOperator,
  FilterValue,
  TableFilter,
  TableFilterGroup,
  TableView,
} from "./types";
import {
  cellValue,
  choicesOf,
  dayOf,
  isEmpty,
  isNumeric,
  labelFor,
  numberFormat,
  textOf,
  typeOf,
} from "./values";
import { cellWords, filterWords } from "./words";

export type FilterKind = "choice" | "text" | "number" | "date" | "custom";

/** Which sort of question a column can answer. */
export function filterKind<Row>(column: DataTableColumn<Row>): FilterKind {
  const type = typeOf(column);
  if (column.filter?.control) return "custom";
  if (isNumeric(column)) return "number";
  if (type === "date") return "date";
  if (column.options || ["status", "tags", "boolean", "person"].includes(type)) return "choice";
  return "text";
}

export const OPERATORS: Record<FilterKind, readonly FilterOperator[]> = {
  choice: ["any-of", "all-of", "none-of", "empty", "not-empty"],
  text: [
    "contains",
    "not-contains",
    "is",
    "is-not",
    "starts-with",
    "ends-with",
    "empty",
    "not-empty",
  ],
  number: [
    "at-least",
    "at-most",
    "more-than",
    "less-than",
    "between",
    "equals",
    "not-equals",
    "empty",
    "not-empty",
  ],
  date: [
    "on",
    "before",
    "after",
    "between",
    "during",
    "last-days",
    "next-days",
    "older-than",
    "empty",
    "not-empty",
  ],
  custom: ["custom"],
};

/** The questions a column offers: its own list, or every one that fits what it holds. */
export function operatorsOf<Row>(column: DataTableColumn<Row>): readonly FilterOperator[] {
  const kind = filterKind(column);
  // Yes or no needs no "is not".
  if (typeOf(column) === "boolean" && kind === "choice") return ["any-of"];
  // Only a column that can hold several values at once can have all of them.
  const fits = OPERATORS[kind].filter((each) => each !== "all-of" || typeOf(column) === "tags");
  const own = column.filter?.operators?.filter((each) => fits.includes(each));
  return own && own.length > 0 && kind !== "custom" ? own : fits;
}

/** Where a question starts before anyone has answered it. */
export function startValue(operator: FilterOperator): FilterValue {
  switch (operator) {
    case "any-of":
    case "all-of":
    case "none-of":
      return [];
    case "between":
      return [null, null];
    case "during":
      return "this-month";
    case "last-days":
    case "next-days":
      return 7;
    case "older-than":
      return 30;
    default:
      return null;
  }
}

export function blankFilter<Row>(column: DataTableColumn<Row>): TableFilter {
  const operator = operatorsOf(column)[0] ?? "contains";
  // Nothing is hidden until people answer, so a question that starts answered waits empty.
  const value = operator === "any-of" || operator === "none-of" ? [] : null;
  return { column: column.id, operator, value };
}

/** The question each filter asks, as one of the words in `filterWords`. */
const QUESTIONS = {
  "any-of": "is",
  "all-of": "hasAllOf",
  "none-of": "isNot",
  contains: "contains",
  "not-contains": "notContains",
  is: "is",
  "is-not": "isNot",
  "starts-with": "startsWith",
  "ends-with": "endsWith",
  equals: "is",
  "not-equals": "isNot",
  "more-than": "moreThan",
  "less-than": "lessThan",
  "at-least": "atLeast",
  "at-most": "atMost",
  between: "between",
  on: "on",
  before: "before",
  after: "after",
  "last-days": "lastDays",
  "next-days": "nextDays",
  "older-than": "olderThan",
  during: "during",
  empty: "isEmpty",
  "not-empty": "isNotEmpty",
} as const satisfies Record<Exclude<FilterOperator, "custom">, keyof typeof filterWords>;

export const questionOf = (operator: FilterOperator, words: typeof filterWords): string =>
  operator === "custom" ? "" : words[QUESTIONS[operator]];

export const needsNoValue = (operator: FilterOperator): boolean =>
  operator === "empty" || operator === "not-empty";

const isRange = (value: FilterValue): value is readonly [string | number | null, string | null] =>
  Array.isArray(value) && value.length === 2;

/** False while people are still filling it in, so a half-made filter never hides rows. */
export function isComplete(filter: TableFilter): boolean {
  if (needsNoValue(filter.operator)) return true;
  const { value } = filter;
  if (filter.operator === "between")
    return isRange(value) && (value[0] !== null || value[1] !== null);
  return !isEmpty(value);
}

const addDays = (day: string, days: number): string =>
  new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10);

const fold = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Builds the test for one filter once, so ten thousand rows stay quick. */
export function testFor<Row>(
  column: DataTableColumn<Row>,
  { operator, value }: TableFilter,
  settings: FormatSettings,
): (row: Row) => boolean {
  if (operator === "empty") return (row) => isEmpty(cellValue(column, row));
  if (operator === "not-empty") return (row) => !isEmpty(cellValue(column, row));
  const kind = filterKind(column);

  if (kind === "custom") {
    const test = column.filter?.test;
    return test ? (row) => test(row, value) : () => true;
  }
  if (kind === "choice") {
    const wanted = new Set((Array.isArray(value) ? value : [value]).map(String));
    const has = (row: Row) => choicesOf(column, row).some((each) => wanted.has(each));
    if (operator === "all-of")
      return (row) => {
        const held = new Set(choicesOf(column, row));
        return [...wanted].every((each) => held.has(each));
      };
    return operator === "none-of" ? (row) => !has(row) : has;
  }
  if (kind === "text") {
    const wanted = fold(String(value));
    const read = (row: Row) => fold(textOf(column, row, settings));
    if (operator === "not-contains") return (row) => !read(row).includes(wanted);
    if (operator === "is") return (row) => read(row) === wanted;
    if (operator === "is-not") return (row) => read(row) !== wanted;
    if (operator === "starts-with") return (row) => read(row).startsWith(wanted);
    if (operator === "ends-with") return (row) => read(row).endsWith(wanted);
    return (row) => read(row).includes(wanted);
  }

  const [low, high] = isRange(value) ? value : [value as string | number, null];
  if (kind === "number") {
    return (row) => {
      const raw = cellValue(column, row);
      if (isEmpty(raw)) return false;
      const at = Number(raw);
      if (operator === "more-than") return at > Number(low);
      if (operator === "less-than") return at < Number(low);
      if (operator === "not-equals") return at !== Number(low);
      if (operator === "at-least") return at >= Number(low);
      if (operator === "at-most") return at <= Number(low);
      if (operator === "between")
        return (low === null || at >= Number(low)) && (high === null || at <= Number(high));
      return at === Number(low);
    };
  }

  // Dates compare as calendar days where the person is, so daylight saving never moves a row.
  const today = toDay(Date.now(), settings.timeZone);
  const [from, to] =
    operator === "during" ? periodDays(low as DatePeriod, today, settings.locale) : ["", ""];
  return (row) => {
    const day = dayOf(cellValue(column, row), settings.timeZone);
    if (!day) return false;
    switch (operator) {
      case "before":
        return day < String(low);
      case "after":
        return day > String(low);
      case "between":
        return (low === null || day >= String(low)) && (high === null || day <= String(high));
      case "last-days":
        // "The last 7 days" is today and the six before it.
        return day <= today && day > addDays(today, -Number(low));
      case "older-than":
        return day < addDays(today, -Number(low));
      case "during":
        return day >= from && day <= to;
      case "next-days":
        return day >= today && day < addDays(today, Number(low));
      default:
        return day === String(low);
    }
  };
}

/** The groups that ask something, without the filters nobody has finished. */
export function completeGroups(
  groups: readonly TableFilterGroup[] | undefined,
): readonly TableFilterGroup[] {
  return (groups ?? []).flatMap((group) => {
    const filters = group.filters.filter(isComplete);
    return filters.length > 0 ? [{ ...group, filters }] : [];
  });
}

/** Everything that hides rows, as filled in so far. */
export type RowQuestion = Pick<TableView, "search" | "filters" | "match"> &
  Partial<Pick<TableView, "filterGroups">>;

export const asksSomething = (view: RowQuestion): boolean =>
  view.search.trim() !== "" ||
  view.filters.some(isComplete) ||
  completeGroups(view.filterGroups).length > 0;

const TEXT = new WeakMap<object, Map<string, string>>();

/** Builds the test for the whole view: its search words and its filters. */
export function matcher<Row extends object>(
  columns: readonly DataTableColumn<Row>[],
  view: RowQuestion,
  settings: FormatSettings,
): (row: Row) => boolean {
  const words = fold(view.search).split(/\s+/).filter(Boolean);
  const searched = columns.filter((column) => isSearchable(column));
  // A yes or a no is searched in the words that people see.
  const { yes, no } = wordsFor("cells", cellWords, settings);
  const key = `${yes}|${no}|${settings.locale}|${settings.timeZone}|${settings.currency}|${settings.units}|${searched.map((c) => c.id)}`;
  const read = (row: Row): string => {
    let texts = TEXT.get(row);
    if (!texts) {
      texts = new Map();
      TEXT.set(row, texts);
    }
    let text = texts.get(key);
    if (text === undefined) {
      text = fold(searched.map((column) => textOf(column, row, settings)).join("\n"));
      texts.set(key, text);
    }
    return text;
  };
  type Test = (row: Row) => boolean;
  const build = (filters: readonly TableFilter[]): Test[] =>
    filters.filter(isComplete).flatMap((filter) => {
      const column = columns.find((each) => each.id === filter.column);
      return column ? [testFor(column, filter, settings)] : [];
    });
  const join = (parts: readonly Test[], match: "all" | "any"): Test =>
    match === "any"
      ? (row) => parts.some((test) => test(row))
      : (row) => parts.every((test) => test(row));
  const tests = [
    ...build(view.filters),
    ...(view.filterGroups ?? []).flatMap((group) => {
      const parts = build(group.filters);
      return parts.length > 0 ? [join(parts, group.match)] : [];
    }),
  ];
  const passes = tests.length > 0 ? join(tests, view.match) : () => true;
  return (row) => {
    if (words.length > 0) {
      const text = read(row);
      if (!words.every((word) => text.includes(word))) return false;
    }
    return passes(row);
  };
}

export const isSensitive = <Row>(column: DataTableColumn<Row>): boolean =>
  typeOf(column) === "sensitive";
export const isSearchable = <Row>(column: DataTableColumn<Row>): boolean =>
  !isSensitive(column) && (column.searchable ?? true);
export const isFilterable = <Row>(column: DataTableColumn<Row>): boolean =>
  !isSensitive(column) && (column.filterable ?? true);
export const isSortable = <Row>(column: DataTableColumn<Row>): boolean =>
  !isSensitive(column) && (column.sortable ?? true);

/** A filter in words: ["Status", "is", "Overdue or Draft"]. */
export function describeFilter<Row>(
  column: DataTableColumn<Row>,
  { operator, value }: TableFilter,
  settings: FormatSettings = {},
): [column: string, operator: string, value: string] {
  const words = wordsFor("filters", filterWords, settings);
  if (operator === "custom") {
    if (isEmpty(value)) return [column.header, "", ""];
    const [question, answer] = column.filter?.describe?.(value) ?? [words.is, words.isSet];
    return [column.header, question, answer];
  }
  const asked = questionOf(operator, words);
  if (needsNoValue(operator) || isEmpty(value)) return [column.header, asked, ""];
  const kind = filterKind(column);
  const show = (each: string | number): string => {
    if (kind === "number")
      return typeOf(column) === "progress"
        ? `${each}%`
        : formatValue(Number(each), numberFormat(column), {
            ...settings,
            // A column of mixed currencies has no one currency to write.
            currency: settings.currency,
          });
    if (kind === "date") return formatExact(String(each), settings.locale);
    return labelFor(column, String(each), settings);
  };
  const safe = (each: string | number): string => {
    try {
      return show(each);
    } catch {
      return writeCount(Number(each), settings.locale);
    }
  };
  if (operator === "during") {
    const period = PERIOD_WORDS[value as DatePeriod];
    return [column.header, asked, period ? words[period] : ""];
  }
  if (operator === "last-days" || operator === "next-days" || operator === "older-than")
    return [column.header, asked, words.dayCount(Number(value))];
  if (operator === "between" && isRange(value)) {
    const [low, high] = value;
    if (low === null)
      return [column.header, kind === "date" ? words.upTo : words.atMost, safe(high as string)];
    if (high === null)
      return [column.header, kind === "date" ? words.since : words.atLeast, safe(low)];
    return [column.header, asked, words.range(safe(low), safe(high))];
  }
  if (Array.isArray(value)) {
    const names = value.map((each) => safe(each as string));
    return [
      column.header,
      asked,
      names.length > 2
        ? `${names[0]} +${names.length - 1}`
        : names.join(` ${operator === "all-of" ? words.and : words.or} `),
    ];
  }
  return [column.header, asked, kind === "text" ? `“${value}”` : safe(value as string | number)];
}

/** A group in words: "Status is Overdue or Amount is more than 250,000". */
export function describeGroup<Row>(
  group: TableFilterGroup,
  columnOf: (id: string) => DataTableColumn<Row> | undefined,
  settings: FormatSettings = {},
): string {
  const words = wordsFor("filters", filterWords, settings);
  return group.filters
    .flatMap((filter) => {
      const column = columnOf(filter.column);
      return column && isComplete(filter)
        ? [describeFilter(column, filter, settings).filter(Boolean).join(" ")]
        : [];
    })
    .join(` ${group.match === "any" ? words.or : words.and} `);
}
