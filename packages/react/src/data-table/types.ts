import type { ReactNode } from "react";
import type { AvatarImage } from "../avatar/avatar";
import type { FormatValueOptions, MetricUnit, PlainUnit } from "../formatted-value/formatted-value";
import type { IconComponent } from "../icon/icon";
import type { Tone } from "../lib/tones";
import type { MeterLimit } from "../meter/meter";
import type { TagColor } from "../tag/tag";
import type { GoodDirection } from "../trend/trend";

/** What a column holds. It decides how cells look, sort, filter and export. */
export type ColumnType =
  | "text"
  | "number"
  | "money"
  | "percent"
  | "unit"
  | "date"
  | "person"
  | "status"
  | "tags"
  | "progress"
  | "link"
  | "boolean"
  | "sensitive";

/** One value a status, tag or text column can take. */
export interface ColumnOption {
  value: string;
  /** In Title Case. @default the value itself */
  label?: string;
  /** For status columns. @default "neutral" */
  tone?: Tone;
  icon?: IconComponent;
}

export type SummaryKind = "sum" | "average" | "min" | "max" | "count";

export interface DataTableColumn<Row> {
  /** Names the column in saved views and exports, so keep it stable: "amount". */
  id: string;
  /** In Title Case, one or two words: "Due Date". */
  header: string;
  /** Puts it under a shared heading with the columns beside it that say the same: "Earnings". */
  headerGroup?: string;
  /** What it holds. It decides how the value is written, sorted, filtered and exported. @default "text" */
  type?: ColumnType;
  /** Reads the value from a row. @default the row's own field with the column's `id` */
  value?: (row: Row) => unknown;
  /** Draws the cell yourself. Sorting, filters and exports still use `value`. */
  cell?: (row: Row) => ReactNode;
  /** Explains the column in an Info Tip beside its header. */
  help?: ReactNode;

  /** The values it can take, in their natural order. Status columns sort by this order. */
  options?: readonly ColumnOption[];
  /** For money, when it is not the FormatProvider's: "USD". Can differ per row. */
  currency?: string | ((row: Row) => string);
  /** For `type="unit"`: "kilogram", "hour". */
  unit?: MetricUnit | PlainUnit;
  /** Other number formatting: decimals, signed, accounting, compact. */
  format?: Pick<FormatValueOptions, "decimals" | "signed" | "accounting" | "compact">;
  /** For numbers: draws the recent values before the number, oldest first, as a Sparkline. */
  history?: (row: Row) => readonly (number | null)[];
  /** For numbers: draws how full it is before the number, as a Meter. */
  meter?: {
    max: number | ((row: Row) => number);
    /** Where the level starts to mean something. An icon says so, beside the color. */
    limits?: readonly MeterLimit[] | ((row: Row) => readonly MeterLimit[]);
  };
  /** For changes in `percent`: draws a Trend, with an arrow and the color of good or bad news. */
  trend?: GoodDirection;
  /**
   * For dates. `short` is "Dec 27, 2026", so a column lines up and is easy to scan. `relative`
   * says "5 min ago". `exact` adds the time and UTC offset, for audit records. @default "short"
   */
  dateFormat?: "short" | "auto" | "relative" | "exact";
  /** Where a link, person or first column goes. */
  href?: (row: Row) => string | undefined;
  /** For people: their picture. */
  image?: (row: Row) => AvatarImage | undefined;
  /** A second, quieter line: a role, an email, an address. */
  description?: (row: Row) => ReactNode;
  /** For sensitive values: fetches the value only when someone asks to see it. */
  load?: (row: Row) => Promise<ReactNode>;

  /**
   * A fixed width in pixels, before people resize it. Leave it out and the column is as wide as
   * its longest value.
   */
  width?: number;
  /** The narrowest that people can make it, in pixels. @default 72 */
  minWidth?: number;
  /**
   * The widest it gets by itself. Longer values end in "…", and pointing at one shows it all.
   * @default 320, or more while the table has room to spare
   */
  maxWidth?: number;
  align?: "start" | "center" | "end";
  /** Whether people can sort by it. @default true */
  sortable?: boolean;
  /** Whether people can filter by it. @default true, except sensitive values */
  filterable?: boolean;
  /** Which questions its filter asks, ready-made answers, or a filter of your own. */
  filter?: ColumnFilter<Row>;
  /**
   * Whether people can group rows by it. Dates group by month; choose `day` or `year` instead,
   * or return the group's name yourself. @default true for text, choices, people and dates
   */
  groupable?: boolean | "day" | "month" | "year" | ((row: Row) => string);
  /** Lets people change its values. Needs `editing` on `useDataTable`. */
  edit?: boolean | ColumnEdit<Row>;
  /** Included when people search the table. @default true, except sensitive values */
  searchable?: boolean;
  /** False keeps it on screen at all times. @default true, except the first column */
  hideable?: boolean;
  /** Included in exports. @default true, except sensitive values */
  exportable?: boolean;
  /** Adds the column to the Summary Row, or draws your own. */
  summary?: SummaryKind | ((rows: readonly Row[]) => ReactNode);
  /**
   * Its place on a phone card. By default the first column is the title, the first status sits
   * beside it, the first amount is at the end, and up to three more show below.
   */
  phone?: "title" | "status" | "end" | "detail" | "more";
}

/** What your own cell editor gets. */
export interface CellControlProps<Row> {
  row: Row;
  value: unknown;
  onValueChange: (value: unknown) => void;
  /** Saves the value and closes. Give the value when it has only just changed. */
  onDone: (value?: unknown) => void;
  onCancel: () => void;
  /** The column's header, to name your control with. */
  label: string;
}

export interface ColumnEdit<Row> {
  /** Locks some rows: `(row) => row.status === "draft"`. @default every row */
  can?: (row: Row) => boolean;
  /** Refuses an empty value. @default false */
  required?: boolean;
  /** The lowest number, or the first day as "2026-12-27". Percentages are parts of 1. */
  min?: number | string;
  max?: number | string;
  /** What is wrong with a value, in a sentence that says how to fix it. Nothing when it is fine. */
  validate?: (value: unknown, row: Row) => string | null | undefined;
  /** The row with the new value in it. @default the row with its own field replaced */
  apply?: (row: Row, value: unknown) => Row;
  /** Your own editor, shown in a panel under the cell. */
  control?: (props: CellControlProps<Row>) => ReactNode;
}

/** One of the six meanings, or one of ten plain colors that mean nothing by themselves. */
export type RuleColor = Tone | TagColor;

/** How a value stands among all the others in its column. */
export interface TableStanding {
  column: string;
  stands: "highest" | "lowest" | "above-average" | "below-average" | "repeated" | "once";
  /** For the highest and lowest: how many. @default 10 */
  count?: number;
  /** Reads `count` as a part of all rows: the highest 10%. */
  percent?: boolean;
}

/** What makes a color rule true, as plain data: a filter, several of them, or a standing. */
export type RuleTest = TableFilter | Omit<TableFilterGroup, "id"> | TableStanding;

/** Colors a row, or one of its cells, when something is true. */
export interface ColorRule {
  show?: "color";
  when: RuleTest;
  tone: RuleColor;
  /** Colors only this column's cell. @default the whole row */
  column?: string;
  /** For cells: `text` colors the value itself instead of what is behind it. @default "fill" */
  look?: "fill" | "text";
}
/** Shades each cell by how high its number or date is. */
export interface ShadeRule {
  show: "shade";
  column: string;
  /** The color of the highest. */
  tone: RuleColor;
  /** The color of the lowest. Values in the middle then have none. */
  lowTone?: RuleColor;
  /** Where the shading starts and ends. @default the lowest and highest in the column */
  min?: number;
  max?: number;
}
/** Draws a bar under each number, as long as the number is high. */
export interface BarRule {
  show: "bars";
  column: string;
  tone: RuleColor;
  /** Numbers under zero. @default "danger" */
  lowTone?: RuleColor;
  /** @default 0, or the lowest number when that is under zero */
  min?: number;
  /** @default the highest in the column */
  max?: number;
}
/** Puts an arrow beside each number: up, level or down. */
export interface ArrowRule {
  show: "arrows";
  column: string;
  /** Up from this number. */
  high: number;
  /** Down to this number. */
  low: number;
  /** Which way is good news, for the color. @default "higher" */
  better?: "higher" | "lower";
}
/** Gives every value in a column a steady color of its own. */
export interface ValuesRule {
  show: "values";
  column: string;
  /** Colors the whole row by it, with an edge in the value's color. */
  row?: boolean;
}

/** A rule as plain data, the way people make them and views keep them. */
export type TableRule = {
  id: string;
  /** In Title Case. @default a description of the rule */
  label?: string;
  /** Switched off, but kept. */
  off?: boolean;
} & (ColorRule | ShadeRule | BarRule | ArrowRule | ValuesRule);

/**
 * A color rule set by the app. The label says why something is colored, for people who cannot
 * tell colors apart, so every rule needs one. The first rule that is true wins.
 */
export type HighlightRule<Row> = {
  /** In Title Case: "Over Budget". */
  label: string;
} & (
  | (Omit<ColorRule, "when"> & {
      /** A test of your own, or a filter such as `{ column: "stock", operator: "less-than", value: 10 }`. */
      when: ((row: Row) => boolean) | RuleTest;
      /** @default an icon that belongs to the color */
      icon?: IconComponent;
    })
  | ShadeRule
  | BarRule
  | ArrowRule
  | ValuesRule
);

/** A stretch of days that moves with the calendar, so a saved view is right next month too. */
export type DatePeriod =
  | "today"
  | "yesterday"
  | "tomorrow"
  | "this-week"
  | "last-week"
  | "next-week"
  | "this-month"
  | "last-month"
  | "next-month"
  | "this-quarter"
  | "last-quarter"
  | "next-quarter"
  | "this-year"
  | "last-year";

export type FilterOperator =
  | "any-of"
  | "all-of"
  | "none-of"
  | "contains"
  | "not-contains"
  | "is"
  | "is-not"
  | "starts-with"
  | "ends-with"
  | "equals"
  | "not-equals"
  | "more-than"
  | "less-than"
  | "at-least"
  | "at-most"
  | "between"
  | "on"
  | "before"
  | "after"
  | "last-days"
  | "next-days"
  | "older-than"
  | "during"
  | "empty"
  | "not-empty"
  | "custom";

/** Text, a number, days as "2026-12-27", several choices, or both ends of a range. */
export type FilterValue = string | number | readonly string[] | readonly [Bound, Bound] | null;
type Bound = string | number | null;

/** A ready answer people can pick with one tap. */
export interface FilterPreset {
  /** In Title Case: "Over 250,000". */
  label: string;
  operator: FilterOperator;
  value: FilterValue;
}

/** What your own filter control gets. */
export interface FilterControlProps {
  value: FilterValue;
  /** Rows follow at once. An empty value (`null`, `""`, `[]`) hides nothing. */
  onValueChange: (value: FilterValue) => void;
  /** The column's header, to name your control with. */
  label: string;
}

export interface ColumnFilter<Row> {
  /** The questions to offer, in order. The first is the one it starts with. @default all that fit */
  operators?: readonly FilterOperator[];
  /** Ready answers above the question. For dates they replace Vera's own; `[]` leaves them out. */
  presets?: readonly FilterPreset[];
  /**
   * Your own control in place of Vera's: a slider, a map, a tree. Its filter has the operator
   * `custom`, so a server can tell it apart. Needs `test`, unless a server does the filtering.
   */
  control?: (props: FilterControlProps) => ReactNode;
  /** Whether a row passes your own control's value. */
  test?: (row: Row, value: FilterValue) => boolean;
  /** Your own control's value in words, after the header: `["is within", "10 km of Baltimore"]`. */
  describe?: (value: FilterValue) => readonly [question: string, answer: string];
}

/** Something to filter by that is not a column on screen, such as "Days Late" or "My Invoices". */
export type FilterField<Row> = Pick<
  DataTableColumn<Row>,
  "id" | "header" | "type" | "value" | "options" | "currency" | "unit" | "format" | "filter"
>;

export interface TableFilter {
  /** The column it looks at. Outside a group, a column has at most one filter. */
  column: string;
  operator: FilterOperator;
  value: FilterValue;
}

/** Filters in brackets: "Overdue, or over 250,000". It counts as one filter beside the others. */
export interface TableFilterGroup {
  id: string;
  match: "all" | "any";
  filters: readonly TableFilter[];
}

export interface TableSort {
  id: string;
  desc: boolean;
}

export type TableDensity = "compact" | "standard" | "roomy";

/** Everything people can arrange. Plain data, so it can be saved, shared and put in a link. */
export interface TableView {
  /** What it is sorted by, the most important first. */
  sort: readonly TableSort[];
  /** The filters that are on, one for each column. */
  filters: readonly TableFilter[];
  /** Filters that belong together, such as "Overdue, or over 250,000". */
  filterGroups: readonly TableFilterGroup[];
  /** Whether a row must pass every filter and group, or any one of them. */
  match: "all" | "any";
  /** What people typed into the search. */
  search: string;
  /** Columns the rows are grouped by, the widest first. */
  groupBy: readonly string[];
  /** Column ids, in order. */
  order: readonly string[];
  /** Ids of the columns that are not on screen. */
  hidden: readonly string[];
  /** Ids of the columns that stay at a side while the others scroll. */
  pinned: { start: readonly string[]; end: readonly string[] };
  /** The columns that people made wider or narrower, in pixels. */
  widths: Readonly<Record<string, number>>;
  /** How tall the rows are. */
  density: TableDensity;
  /** Whether long text runs onto more lines. */
  wrap: boolean;
  /** How many rows are on a page. */
  pageSize: number;
  /** Color rules people made themselves. They come before the app's own. */
  rules: readonly TableRule[];
}

/** What a server needs to answer with one page of rows. */
export interface TableQuery
  extends Pick<
    TableView,
    "sort" | "filters" | "filterGroups" | "match" | "search" | "groupBy" | "pageSize"
  > {
  /** From 1. */
  page: number;
}

/** One thing people can do with a row, or with several. */
export interface TableAction<Target> {
  /** In Title Case: "Approve". */
  label: string;
  icon?: IconComponent;
  onClick?: (target: Target) => void;
  /** Red, for actions that delete or end something. */
  tone?: "default" | "danger";
  /** Draws it as a button; the rest go into the More menu. Two at most. */
  primary?: boolean;
  disabled?: boolean;
}

/** Where a row was dragged or moved to. */
export interface RowMove<Row> {
  row: Row;
  id: string;
  /** Its place before and after, counted from 0. */
  from: number;
  to: number;
  /** Every row in its new order, ready to save. */
  rows: readonly Row[];
}

export interface RowAction<Row> extends TableAction<Row> {
  /** Makes it a link instead. */
  href?: string;
}
