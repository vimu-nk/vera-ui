import { completeGroups, isComplete, operatorsOf } from "./filters";
import { isRuleComplete, kindsFor, PLAIN_COLORS } from "./highlights";
import { PERIODS } from "./periods";
import type {
  DataTableColumn,
  RuleColor,
  RuleTest,
  TableFilter,
  TableFilterGroup,
  TableRule,
  TableView,
} from "./types";

export function defaultView<Row>(
  columns: readonly DataTableColumn<Row>[],
  given: Partial<TableView> = {},
): TableView {
  return {
    sort: [],
    filters: [],
    filterGroups: [],
    match: "all",
    search: "",
    groupBy: [],
    order: columns.map((column) => column.id),
    hidden: [],
    pinned: { start: [], end: [] },
    widths: {},
    density: "standard",
    wrap: false,
    pageSize: 25,
    rules: [],
    ...given,
  };
}

const KEYS: readonly (keyof TableView)[] = [
  "sort",
  "filters",
  "filterGroups",
  "match",
  "search",
  "groupBy",
  "order",
  "hidden",
  "pinned",
  "widths",
  "density",
  "wrap",
  "pageSize",
  "rules",
];

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Only what differs from another view, so links and saved views stay short. */
export function viewChanges(view: TableView, from: TableView): Partial<TableView> {
  const clean = {
    ...view,
    filters: view.filters.filter(isComplete),
    filterGroups: completeGroups(view.filterGroups),
    rules: view.rules.filter(isRuleComplete),
  };
  return Object.fromEntries(
    KEYS.filter((key) => !same(clean[key], from[key])).map((key) => [key, clean[key]]),
  );
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isColor = (value: unknown): value is RuleColor =>
  [...PLAIN_COLORS, "neutral", "info", "success", "warning", "danger", "discovery"].some(
    (each) => each === value,
  );

/** Checks one color rule from a link or from storage. Null when it no longer makes sense. */
function cleanRule<Row>(
  given: Record<string, unknown>,
  columns: readonly DataTableColumn<Row>[],
  isFilter: (each: unknown) => each is TableFilter,
  id: string,
): TableRule | null {
  const kinds = (id: unknown) => {
    const column = columns.find((each) => each.id === id);
    return column ? kindsFor(column) : [];
  };
  const color = (value: unknown): RuleColor | undefined => (isColor(value) ? value : undefined);
  const number = (value: unknown) => (Number.isFinite(value) ? (value as number) : undefined);
  const common = {
    id,
    ...(typeof given.label === "string" && given.label ? { label: given.label } : {}),
    ...(given.off === true ? { off: true } : {}),
  };
  const { column, show } = given;
  const tone = color(given.tone) ?? "yellow";
  if (show === undefined || show === "color") {
    const { when } = given;
    let test: RuleTest | null = null;
    if (isFilter(when)) test = when;
    else if (isObject(when) && Array.isArray(when.filters)) {
      const filters = when.filters.filter(isFilter);
      if (filters.length > 0) test = { match: when.match === "any" ? "any" : "all", filters };
    } else if (isObject(when)) {
      const stands = kinds(when.column).find((kind) => kind === when.stands);
      if (stands)
        test = {
          column: when.column as string,
          stands: stands as "highest",
          count: Math.max(1, number(when.count) ?? 10),
          percent: when.percent === true,
        };
    }
    if (!test) return null;
    const known = columns.some((each) => each.id === column);
    return {
      ...common,
      when: test,
      tone,
      ...(known ? { column: column as string } : {}),
      ...(given.look === "text" ? { look: "text" as const } : {}),
    };
  }
  if (!kinds(column).some((kind) => kind === show)) return null;
  const base = { ...common, column: column as string };
  if (show === "values") return { ...base, show, row: given.row === true };
  if (show === "arrows") {
    const [high, low] = [number(given.high), number(given.low)];
    if (high === undefined || low === undefined) return null;
    return { ...base, show, high, low, better: given.better === "lower" ? "lower" : "higher" };
  }
  if (show !== "shade" && show !== "bars") return null;
  return {
    ...base,
    show,
    tone,
    lowTone: color(given.lowTone),
    min: number(given.min),
    max: number(given.max),
  };
}

/**
 * Checks a view from a link or from storage, keeping only the parts that still make sense.
 * Columns come and go between releases, and anyone can type in an address bar.
 */
export function cleanView<Row>(
  given: unknown,
  columns: readonly DataTableColumn<Row>[],
  /** What people can filter by, when that is more than the columns. */
  fields: readonly DataTableColumn<Row>[] = columns,
): Partial<TableView> {
  if (!isObject(given)) return {};
  const byId = new Map(columns.map((column) => [column.id, column]));
  const ids = (value: unknown): string[] | undefined =>
    Array.isArray(value)
      ? [...new Set(value.filter((id): id is string => typeof id === "string" && byId.has(id)))]
      : undefined;
  const view: Partial<TableView> = {};
  if (Array.isArray(given.sort))
    view.sort = given.sort.flatMap((each) =>
      isObject(each) && typeof each.id === "string" && byId.has(each.id)
        ? [{ id: each.id, desc: each.desc === true }]
        : [],
    );
  const isFilter = (each: unknown): each is TableFilter => {
    if (!isObject(each)) return false;
    const column = fields.find((field) => field.id === each.column);
    if (!column) return false;
    const plain = (value: unknown) =>
      value === null || typeof value === "string" || typeof value === "number";
    return (
      operatorsOf(column).some((operator) => operator === each.operator) &&
      (each.operator !== "during" || PERIODS.some((period) => period === each.value)) &&
      (plain(each.value) || (Array.isArray(each.value) && each.value.every(plain)))
    );
  };
  if (Array.isArray(given.filters)) view.filters = given.filters.filter(isFilter);
  if (Array.isArray(given.filterGroups))
    view.filterGroups = given.filterGroups.flatMap((each, i): TableFilterGroup[] => {
      if (!isObject(each) || !Array.isArray(each.filters)) return [];
      const filters = each.filters.filter(isFilter);
      return filters.length > 0
        ? [{ id: `group-${i + 1}`, match: each.match === "all" ? "all" : "any", filters }]
        : [];
    });
  if (Array.isArray(given.rules))
    view.rules = given.rules.flatMap((each, i) => {
      const rule = isObject(each) ? cleanRule(each, fields, isFilter, `rule-${i + 1}`) : null;
      return rule ? [rule] : [];
    });
  if (given.match === "all" || given.match === "any") view.match = given.match;
  if (typeof given.search === "string") view.search = given.search;
  const groupBy = ids(given.groupBy);
  if (groupBy) view.groupBy = groupBy.slice(0, 2);
  const order = ids(given.order);
  // Columns added since the view was saved go to the end.
  if (order)
    view.order = [...order, ...columns.map((c) => c.id).filter((id) => !order.includes(id))];
  const hidden = ids(given.hidden);
  if (hidden) view.hidden = hidden;
  if (isObject(given.pinned))
    view.pinned = { start: ids(given.pinned.start) ?? [], end: ids(given.pinned.end) ?? [] };
  if (isObject(given.widths))
    view.widths = Object.fromEntries(
      Object.entries(given.widths).filter(
        (entry): entry is [string, number] =>
          byId.has(entry[0]) && typeof entry[1] === "number" && entry[1] >= 40 && entry[1] <= 2000,
      ),
    );
  if (given.density === "compact" || given.density === "standard" || given.density === "roomy")
    view.density = given.density;
  if (typeof given.wrap === "boolean") view.wrap = given.wrap;
  if (typeof given.pageSize === "number" && given.pageSize >= 1 && given.pageSize <= 1000)
    view.pageSize = Math.floor(given.pageSize);
  return view;
}

/** Writes a view as short text for a link. */
export function viewToText(changes: Partial<TableView>): string {
  return Object.keys(changes).length === 0 ? "" : JSON.stringify(changes);
}

/** Reads a view back from a link. Anything broken is ignored. */
export function viewFromText<Row>(
  text: string | null | undefined,
  columns: readonly DataTableColumn<Row>[],
  fields: readonly DataTableColumn<Row>[] = columns,
): Partial<TableView> {
  if (!text) return {};
  try {
    return cleanView(JSON.parse(text), columns, fields);
  } catch {
    return {};
  }
}
