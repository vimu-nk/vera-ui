import type { ReactElement } from "react";
import { cn } from "../lib/cn";
import { DataCell } from "./cells";
import type { DataTableColumn } from "./types";

/** The cell that names a row, and opens it when it can be opened. */
export function TitleCell<Row>({
  column,
  row,
  query,
  wrap,
  href,
  onOpen,
  className,
}: {
  column: DataTableColumn<Row>;
  row: Row;
  query?: string;
  wrap?: boolean;
  href?: string;
  onOpen?: (row: Row) => void;
  className?: string;
}): ReactElement {
  const cell = (
    <DataCell
      column={href && !column.href ? { ...column, href: () => href } : column}
      row={row}
      query={query}
      wrap={wrap}
    />
  );
  if (!onOpen || href || column.href) return cell;
  return (
    <button
      type="button"
      onClick={() => onOpen(row)}
      className={cn(
        "block max-w-full min-w-0 cursor-pointer rounded-[2px] text-start [font:inherit] font-medium text-table-link underline-offset-[0.2em] hover:underline",
        "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
        className,
      )}
    >
      {cell}
    </button>
  );
}
