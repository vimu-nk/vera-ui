import { createContext, type ReactElement, type ReactNode, useContext } from "react";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { printSheetWords } from "./words";

/** Which rows of the table are on this page. */
export const RowsContext = createContext<{ from: number; to: number; last: boolean } | null>(null);

export interface PrintColumn<Row> {
  id: string;
  /** In Title Case. */
  header: string;
  /** `end` for amounts. @default "start" */
  align?: "start" | "end";
  /** Any CSS width: "18mm", "40%". */
  width?: string;
  /** What to print in the cell. */
  cell: (row: Row, index: number) => ReactNode;
}

export interface PrintTableProps<Row> {
  /** What it lists, for screen readers. */
  label: string;
  /** What to print of each row. */
  columns: readonly PrintColumn<Row>[];
  /** The lines. The table goes on over as many pages as it needs. */
  rows: readonly Row[];
  /** What tells one row from another. */
  rowId: (row: Row) => string;
  /** Lines under the last row, the strong one last: Subtotal, Sales Tax, Total. */
  totals?: readonly { label: string; value: ReactNode; strong?: boolean }[];
}

/**
 * A table on a Print Sheet. When it is longer than the page it goes on over the next one, with
 * its header again, and no row is ever cut in two. It has to be directly inside the sheet.
 */
export function PrintTable<Row>({
  label,
  columns,
  rows,
  rowId,
  totals,
}: PrintTableProps<Row>): ReactElement {
  const words = useWords("printSheet", printSheetWords);
  const part = useContext(RowsContext);
  const from = part?.from ?? 0;
  const shown = part ? rows.slice(from, part.to) : rows;
  const end = (align?: "start" | "end") => (align === "end" ? "text-end tabular-nums" : "");
  return (
    <table
      data-print-table=""
      aria-label={from > 0 ? words.continued(label) : label}
      className="w-full table-fixed border-separate border-spacing-0 text-start"
    >
      <colgroup>
        {columns.map((column) => (
          <col key={column.id} style={{ width: column.width }} />
        ))}
      </colgroup>
      <thead>
        <tr data-print-head="">
          {columns.map((column) => (
            <th
              key={column.id}
              scope="col"
              className={cn(
                "border-b border-paper-line-strong bg-paper-header-background px-[2mm] py-[1.6mm] text-start align-bottom font-medium text-paper-text",
                end(column.align),
              )}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {shown.map((row, index) => (
          <tr key={rowId(row)} data-print-row="">
            {columns.map((column) => (
              <td
                key={column.id}
                className={cn(
                  "border-b border-paper-line px-[2mm] py-[1.6mm] align-top [overflow-wrap:anywhere]",
                  end(column.align),
                )}
              >
                {column.cell(row, from + index)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
      {totals && totals.length > 0 && (part?.last ?? true) && (
        <tfoot>
          {totals.map((total) => (
            <tr key={total.label} data-print-foot="">
              <th
                scope="row"
                colSpan={Math.max(1, columns.length - 1)}
                className={cn(
                  "px-[2mm] py-[1.2mm] text-end font-normal text-paper-muted",
                  total.strong && "border-t border-paper-line-strong font-semibold text-paper-text",
                )}
              >
                {total.label}
              </th>
              <td
                className={cn(
                  "px-[2mm] py-[1.2mm] text-end tabular-nums",
                  total.strong && "border-t border-paper-line-strong font-semibold",
                )}
              >
                {total.value}
              </td>
            </tr>
          ))}
        </tfoot>
      )}
    </table>
  );
}

/** Starts what follows on a new page. */
export function PageBreak(): ReactElement {
  return <span data-print-break="" hidden />;
}
