import { Copy, Funnel, Rows, Table } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { useWords } from "../lib/use-words";
import { wordsFor } from "../lib/words";
import { announce } from "../live-announcer/live-announcer";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuSeparator,
} from "../menu/menu";
import { type AnyTable, countOf, pointAt } from "./context";
import { copyCells, fullHeader, isExportable, toCells } from "./export";
import { filterKind, isFilterable, operatorsOf } from "./filters";
import { actionItem } from "./row-actions";
import type { DataTableColumn, RowAction } from "./types";
import { cellValue, choicesOf, isEmpty, textOf } from "./values";
import { dataTableWords } from "./words";

/** Where people pressed. */
export interface RowMenuTarget {
  id: string;
  name: string;
  /** The column under the pointer, when it is one. */
  column: string | null;
  x: number;
  y: number;
}

/** Copies rows for a spreadsheet, and says so. Sensitive columns are left out. */
export async function copyRows(
  table: AnyTable,
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  rows: readonly any[],
  headings = false,
): Promise<boolean> {
  const cells = toCells(table.visibleColumns, rows.map(table.current), table.settings);
  const fine = await copyCells(headings ? cells : cells.slice(1));
  const words = wordsFor("dataTable", dataTableWords, table.settings);
  announce(
    fine ? words.copied(countOf(rows.length, table.noun, table.settings.locale)) : words.cannotCopy,
  );
  return fine;
}

/** The filter that keeps only rows with the same value, when the column can ask for that. */
function sameAs(
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  column: DataTableColumn<any>,
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  row: any,
) {
  const value = cellValue(column, row);
  if (isEmpty(value) || !isFilterable(column)) return null;
  const kind = filterKind(column);
  if (kind === "choice" && operatorsOf(column).includes("any-of"))
    return { column: column.id, operator: "any-of" as const, value: choicesOf(column, row) };
  if (kind === "text" && operatorsOf(column).includes("is"))
    return { column: column.id, operator: "is" as const, value: String(value) };
  return null;
}

/**
 * The menu that opens where people right-click a row: what they can do with it, and quick ways to
 * copy it or to find more like it. Everything here can also be done another way.
 */
export function RowMenu({
  table,
  target,
  open,
  onClose,
  onCopied,
  actions,
  children,
}: {
  table: AnyTable;
  target: RowMenuTarget | null;
  open: boolean;
  onClose: () => void;
  onCopied: (ids: readonly string[]) => void;
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  actions: ((row: any) => readonly RowAction<any>[]) | undefined;
  children?: ReactNode;
}): ReactElement | null {
  const words = useWords("dataTable", dataTableWords);
  const row = target && table.pageRows.find((each) => table.rowId(each) === target.id);
  if (!target || !row) return null;
  const { selection } = table;
  // On a chosen row, copying takes every chosen row.
  const several = selection.has(target.id) && selection.rows.length > 1;
  const rows = several ? selection.rows : [row];
  const column = target.column ? table.column(target.column) : undefined;
  const list = actions?.(row) ?? [];
  const safe = list.filter((action) => action.tone !== "danger");
  const danger = list.filter((action) => action.tone === "danger");
  const alike = column && table.canFilter ? sameAs(column, row) : null;
  const copy = async (headings: boolean) => {
    if (await copyRows(table, rows, headings)) onCopied(rows.map(table.rowId));
  };
  const what = countOf(rows.length, table.noun, table.settings.locale);
  return (
    <Menu open={open} onOpenChange={(next) => !next && onClose()}>
      <MenuContent
        anchor={pointAt(target.x, target.y)}
        sideOffset={2}
        aria-label={words.actionsFor(target.name)}
      >
        <MenuGroup>
          <MenuGroupLabel>{target.name}</MenuGroupLabel>
          {safe.map((action) => actionItem(action, row))}
        </MenuGroup>
        {safe.length > 0 && <MenuSeparator />}
        {children}
        {column && isExportable(column) && (
          <MenuItem
            icon={<Icon icon={Copy} />}
            onClick={async () => {
              const text = textOf(column, table.current(row), table.settings);
              const fine = await copyCells([[text]]);
              if (fine) onCopied([target.id]);
              announce(fine ? words.copied(fullHeader(column)) : words.cannotCopy);
            }}
          >
            {words.copyColumn(column.header)}
          </MenuItem>
        )}
        <MenuItem icon={<Icon icon={Rows} />} onClick={() => copy(false)}>
          {several ? words.copyRows(what) : words.copyRow}
        </MenuItem>
        <MenuItem icon={<Icon icon={Table} />} onClick={() => copy(true)}>
          {several ? words.copyRowsWithHeadings(what) : words.copyRowWithHeadings}
        </MenuItem>
        {alike && column && (
          <>
            <MenuSeparator />
            <MenuItem
              icon={<Icon icon={Funnel} />}
              onClick={() => {
                table.setFilter(alike);
                announce(words.filteredBy(column.header));
              }}
            >
              {words.showOnly(textOf(column, row, table.settings))}
            </MenuItem>
          </>
        )}
        {danger.length > 0 && <MenuSeparator />}
        {danger.map((action) => actionItem(action, row))}
      </MenuContent>
    </Menu>
  );
}
