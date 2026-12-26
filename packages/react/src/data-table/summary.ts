import type { FormatSettings } from "../formatted-value/format-provider";
import { formatValue } from "../formatted-value/formatted-value";
import { wordsFor } from "../lib/words";
import type { DataTableColumn, SummaryKind } from "./types";
import { cellValue, isEmpty, isNumeric, numberFormat } from "./values";
import { dataTableWords } from "./words";

export interface ColumnTotals {
  sum: number;
  average: number | null;
  min: number | null;
  max: number | null;
  /** How many rows have a value. */
  count: number;
  /** The currency they share. Null when they are mixed: those cannot be added up. */
  currency: string | null | undefined;
}

/** Adds up one column. Rows without a value are left out of the average. */
export function totalsOf<Row>(column: DataTableColumn<Row>, rows: readonly Row[]): ColumnTotals {
  let sum = 0;
  let count = 0;
  let min: number | null = null;
  let max: number | null = null;
  let currency: string | null | undefined;
  for (const row of rows) {
    const raw = cellValue(column, row);
    if (isEmpty(raw)) continue;
    const value = Number(raw);
    // Text and dates can be counted, but not added up.
    if (Number.isNaN(value)) {
      count += 1;
      continue;
    }
    const mine = numberFormat(column, row).currency;
    if (min === null) currency = mine;
    else if (currency !== mine) currency = null;
    sum += value;
    count += 1;
    min = min === null ? value : Math.min(min, value);
    max = max === null ? value : Math.max(max, value);
  }
  // Computers add 0.1 and 0.2 to 0.30000000000000004.
  sum = Math.round(sum * 1e6) / 1e6;
  return {
    sum,
    average: count ? Math.round((sum / count) * 1e6) / 1e6 : null,
    min,
    max,
    count,
    currency,
  };
}

export interface ColumnSummary {
  totals: ColumnTotals;
  /** The number to show. Null when there is nothing to add up. */
  value: number | null;
  /** Amounts in different currencies have no total. */
  mixed: boolean;
}

/** The numbers for a Summary Row, worked out once for each set of rows. */
export function summariesOf<Row>(
  columns: readonly DataTableColumn<Row>[],
  rows: readonly Row[],
  given: Readonly<Record<string, number>> | undefined,
): Map<string, ColumnSummary> {
  return new Map(
    columns.flatMap((column) => {
      const kind = column.summary;
      if (!kind || typeof kind === "function") return [];
      const totals = totalsOf(column, rows);
      const known = given?.[column.id];
      const summary: ColumnSummary = {
        totals,
        value: known ?? totals[kind],
        mixed: known === undefined && totals.currency === null && kind !== "count",
      };
      return [[column.id, summary] as const];
    }),
  );
}

/** How wide a column must be to show its total in full, in pixels. */
export function summaryWidth<Row>(
  column: DataTableColumn<Row>,
  { value, totals, mixed }: ColumnSummary,
  settings: FormatSettings,
): number {
  const words = wordsFor("dataTable", dataTableWords, settings);
  if (mixed) return Math.max(140, words.mixedCurrencies.length * 7.5);
  if (value === null || column.summary === "count" || !isNumeric(column)) return 0;
  const text = formatValue(
    value,
    { ...numberFormat(column), ...(totals.currency ? { currency: totals.currency } : {}) },
    settings,
  );
  const { summary } = column;
  const name = typeof summary === "string" ? words[SUMMARY_WORDS[summary]] : "";
  const word = summary === "sum" ? 0 : Math.max(60, name.length * 7);
  return Math.ceil(text.length * 7.8 + 26 + word);
}

/** The word for each kind of total, as one of `dataTableWords`. */
export const SUMMARY_WORDS = {
  sum: "total",
  average: "average",
  min: "lowest",
  max: "highest",
  count: "count",
} as const satisfies Record<SummaryKind, keyof typeof dataTableWords>;
