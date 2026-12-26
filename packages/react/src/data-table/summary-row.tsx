import type { ReactElement } from "react";
import { EmptyValue, FormattedValue } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import type { AnyTable } from "./context";
import { countOf } from "./context";
import { pinClass } from "./header-cell";
import { alignOf, type Pin } from "./layout";
import { type ColumnSummary, SUMMARY_WORDS } from "./summary";
import type { DataTableColumn } from "./types";
import { numberFormat } from "./values";
import { dataTableWords } from "./words";

export interface SummaryRowProps {
  table: AnyTable;
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  rows: readonly any[];
  summaries: ReadonlyMap<string, ColumnSummary>;
  pins: readonly (Pin | undefined)[];
  /** Cells before and after the columns: checkbox, arrow, actions. */
  before: readonly (Pin | undefined)[];
  after: readonly (Pin | undefined)[];
  sticky: boolean;
}

const cell = "border-t border-table-border bg-inherit px-3 h-10 compact:h-8";

/** One total, with a word before it when it is not a plain sum. */
export function SummaryValue<Row>({
  column,
  rows,
  summary: known,
}: {
  column: DataTableColumn<Row>;
  rows: readonly Row[];
  summary: ColumnSummary | undefined;
}): ReactElement | null {
  const words = useWords("dataTable", dataTableWords);
  const { summary } = column;
  if (typeof summary === "function") return <>{summary(rows)}</>;
  if (!summary || !known) return null;
  const { totals, value, mixed } = known;
  const word = words[SUMMARY_WORDS[summary]];
  return (
    <span className="inline-flex max-w-full items-baseline gap-1.5 whitespace-nowrap">
      {summary !== "sum" && (
        <span className="truncate type-label-01 font-normal text-table-text-muted">{word}</span>
      )}
      {summary === "sum" && <span className="sr-only">{word} </span>}
      {mixed ? (
        <span className="type-label-01 font-normal text-table-text-muted">
          {words.mixedCurrencies}
        </span>
      ) : value === null ? (
        <EmptyValue />
      ) : (
        <FormattedValue
          value={value}
          {...(summary === "count" ? {} : numberFormat(column))}
          {...(totals.currency && summary !== "count" ? { currency: totals.currency } : {})}
          interactive={false}
        />
      )}
    </span>
  );
}

/**
 * Totals along the bottom of the table. The first cell always says what they cover: every
 * matching row, or only this page when the server has not added up the rest.
 */
export function SummaryRow({
  table,
  rows,
  summaries,
  pins,
  before,
  after,
  sticky,
}: SummaryRowProps): ReactElement {
  const words = useWords("dataTable", dataTableWords);
  const { server } = table.options;
  const partial = Boolean(server) && !server?.summaries && table.matchedCount !== rows.length;
  const covers = partial
    ? words.thisPage
    : table.matchedCount === undefined
      ? words.all
      : countOf(table.matchedCount, table.noun, table.settings.locale);
  const edge = (pin: Pin | undefined, i: number, side: string) => (
    <td
      key={`${side}${i}`}
      style={pin?.style}
      className={cn("border-t border-table-border bg-inherit", pinClass(pin))}
    />
  );
  return (
    <tfoot className={cn("bg-table-summary-background", sticky && "sticky bottom-0 z-3")}>
      <tr className="bg-inherit">
        {before.map((pin, i) => edge(pin, i, "before"))}
        {table.visibleColumns.map((column, i) => {
          const pin = pins[i];
          const align = alignOf(column);
          const classes = cn(
            cell,
            "type-body-compact-01 font-semibold text-table-text",
            align === "end" ? "text-end" : align === "center" ? "text-center" : "text-start",
            pinClass(pin),
          );
          return i === 0 && !column.summary ? (
            <th key={column.id} scope="row" style={pin?.style} className={classes}>
              <span className="block truncate">{covers}</span>
            </th>
          ) : (
            <td key={column.id} style={pin?.style} className={classes}>
              <SummaryValue column={column} rows={rows} summary={summaries.get(column.id)} />
            </td>
          );
        })}
        {after.map((pin, i) => edge(pin, i, "after"))}
      </tr>
    </tfoot>
  );
}
