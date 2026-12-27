import { createContext, useContext } from "react";
import { writeCount } from "../lib/count";
import type { DataTableState } from "./use-data-table";

/** The parts around the rows do not care what a row is. */
// biome-ignore lint/suspicious/noExplicitAny: rows of any app pass through here
export type AnyTable = DataTableState<any>;

export const TableContext = createContext<AnyTable | null>(null);

/** Flashes the rows that were just copied, when the part is inside the Data Table. */
export const CopiedContext = createContext<(ids: readonly string[]) => void>(() => {});

/** The table a part belongs to: the one given, or the Data Table around it. */
export function useTableContext(given: AnyTable | undefined, part: string): AnyTable {
  const around = useContext(TableContext);
  const table = given ?? around;
  if (!table)
    throw new Error(
      `Vera UI: put ${part} inside a DataTable, or give it the table with \`table\`.`,
    );
  return table;
}

/** "1 invoice", "1,240 invoices", in the language of the table. */
export function countOf(count: number, noun: readonly [string, string], locale?: string): string {
  return `${writeCount(count, locale)} ${noun[count === 1 ? 0 : 1]}`;
}

/** Keeps an element's place for a menu that opens at the pointer. */
export const pointAt = (x: number, y: number) => ({
  getBoundingClientRect: () => DOMRect.fromRect({ x, y, width: 0, height: 0 }),
});
