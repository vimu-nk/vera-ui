import { CaretUp, Copy, X } from "@phosphor-icons/react";
import { Fragment, type ReactElement, type ReactNode, useEffect, useMemo, useRef } from "react";
import { Button } from "../button/button";
import { FormattedValue } from "../formatted-value/formatted-value";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { MenuItem } from "../menu/menu";
import { OverflowMenu } from "../menu-button/menu-button";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { type AnyTable, countOf, useTableContext } from "./context";
import { copyRows } from "./row-menu";
import { SUMMARY_WORDS, totalsOf } from "./summary";
import type { DataTableColumn, TableAction } from "./types";
import type { TableSelection } from "./use-data-table";
import { isNumeric, numberFormat, typeOf } from "./values";
import { bulkActionWords, dataTableWords } from "./words";

export interface BulkActionBarProps<Row = unknown> {
  /** Three or four at most; `primary` ones are buttons and the rest go in the More menu. */
  actions?: readonly TableAction<TableSelection<Row>>[];
  /** Adds up the chosen rows, for amounts and any column with a `summary`. @default true */
  totals?: boolean;
  /** Offers to copy the chosen rows for a spreadsheet, as Ctrl C does. @default true */
  copy?: boolean;
  children?: ReactNode;
  table?: AnyTable;
  className?: string;
}

/**
 * Rises when rows are chosen: how many, what they add up to, and what can be done with them.
 * It stays in view while people scroll, and the choice is kept from page to page.
 */
export function BulkActionBar<Row = unknown>({
  actions = [],
  totals = true,
  copy = true,
  children,
  table: given,
  className,
}: BulkActionBarProps<Row>): ReactElement | null {
  const write = useCount();
  const table = useTableContext(given, "BulkActionBar");
  const words = useWords("bulkActions", bulkActionWords);
  const { selection, noun } = table;
  const { count, available, everything, rows } = selection;
  const bar = useRef<HTMLElement>(null);
  const before = useRef(0);
  useEffect(() => {
    if (count === before.current) return;
    const first = before.current === 0;
    before.current = count;
    announce(
      count === 0
        ? words.nothing
        : words.chosen(countOf(count, noun, table.settings.locale), first),
    );
  }, [count, noun, table.settings.locale, words]);

  if (count === 0) return null;
  const main = actions.filter((action) => action.primary);
  const rest = actions.filter((action) => !action.primary);
  const more =
    !everything && selection.page === "all" && available !== undefined && available > count;
  const run = (action: TableAction<TableSelection<Row>>) =>
    action.onClick?.(selection as unknown as TableSelection<Row>);
  const danger = (action: TableAction<TableSelection<Row>>) =>
    action.tone === "danger" ? ("danger-quiet" as const) : ("secondary" as const);

  return (
    <section
      ref={bar}
      aria-label={words.label}
      className={cn(
        "sticky bottom-0 z-3 border-t border-bulk-border bg-bulk-background",
        "flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 type-body-compact-01 text-bulk-text animate-rise reduced-motion:animate-none",
        className,
      )}
    >
      <span className="flex items-center gap-2">
        <span className="flex h-6 min-w-6 items-center justify-center rounded-bulk bg-bulk-count-background px-1.5 font-semibold text-bulk-count-text tabular-nums">
          {write(count)}
        </span>
        <span className="font-medium">{words.selected}</span>
      </span>
      {more && (
        <Button variant="ghost" size="sm" onClick={selection.selectEverything}>
          {words.selectAll(write(available))}
        </Button>
      )}
      {totals && !everything && rows.length > 1 && <Totals table={table} rows={rows} />}
      <span className="ms-auto flex flex-wrap items-center gap-1.5">
        {children}
        {main.map((action) => (
          <Button
            key={action.label}
            variant={danger(action)}
            size="sm"
            startIcon={action.icon && <Icon icon={action.icon} />}
            disabled={action.disabled}
            onClick={() => run(action)}
          >
            {action.label}
          </Button>
        ))}
        {/* Rows the browser has never seen cannot be copied here. */}
        {copy && !everything && (
          <IconButton
            icon={Copy}
            label={words.copy}
            size="sm"
            variant="ghost"
            onClick={() => copyRows(table, rows)}
          />
        )}
        {rest.length > 0 && (
          <OverflowMenu label={words.more} size="sm" side="top">
            {rest.map((action) => (
              <MenuItem
                key={action.label}
                icon={action.icon && <Icon icon={action.icon} />}
                tone={action.tone}
                disabled={action.disabled}
                onClick={() => run(action)}
              >
                {action.label}
              </MenuItem>
            ))}
          </OverflowMenu>
        )}
        <IconButton
          icon={X}
          label={words.clear}
          size="sm"
          variant="ghost"
          onClick={() => {
            // The bar is about to go, so focus moves back to the rows.
            bar.current
              ?.closest("section[data-layout]")
              ?.querySelector<HTMLElement>("[role=checkbox],input[type=radio]")
              ?.focus({ preventScroll: true });
            selection.clear();
          }}
        />
      </span>
    </section>
  );
}

function Totals({
  table,
  rows,
}: {
  table: AnyTable;
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  rows: readonly any[];
}): ReactElement | null {
  const { visibleColumns } = table;
  const words = useWords("bulkActions", bulkActionWords);
  const kinds = useWords("dataTable", dataTableWords);
  const adding = useMemo(
    () =>
      visibleColumns
        // Adding up amounts makes sense; adding up years or percentages does not.
        .filter(
          (column) =>
            isNumeric(column) &&
            (["money", "unit"].includes(typeOf(column)) || typeof column.summary === "string"),
        )
        .map((column) => ({ column, totals: totalsOf(column, rows) }))
        .filter(({ totals }) => totals.count > 0),
    [visibleColumns, rows],
  );
  const first =
    adding.find(({ column, totals }) => typeOf(column) === "money" && totals.currency !== null) ??
    adding.find(({ totals }) => totals.currency !== null);
  if (!first) return null;
  const show = (
    // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
    column: DataTableColumn<any>,
    value: number | null,
    currency: string | null | undefined,
  ) => (
    <FormattedValue
      value={value}
      {...numberFormat(column)}
      {...(currency ? { currency } : {})}
      interactive={false}
    />
  );
  // Percentages have no total worth showing.
  const adds = typeOf(first.column) !== "percent";
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            endIcon={<Icon icon={CaretUp} weight="bold" />}
            className="tabular-nums"
          />
        }
      >
        <span className="font-normal text-bulk-label">
          {(adds ? words.totalOf : words.averageOf)(first.column.header)}
        </span>
        {show(first.column, adds ? first.totals.sum : first.totals.average, first.totals.currency)}
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        width="auto"
        title={words.title(countOf(rows.length, table.noun, table.settings.locale))}
      >
        <div className="flex flex-col gap-4">
          {adding.map(({ column, totals: t }) => (
            <div key={column.id}>
              <p className="mb-1 type-label-01 font-medium text-popover-title">{column.header}</p>
              {t.currency === null ? (
                <p>{words.cannotAdd}</p>
              ) : (
                <dl className="grid min-w-48 grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                  {(["sum", "average", "min", "max"] as const)
                    .filter((kind) => kind !== "sum" || typeOf(column) !== "percent")
                    .map((kind) => (
                      <Fragment key={kind}>
                        <dt>{kinds[SUMMARY_WORDS[kind]]}</dt>
                        <dd className="m-0 text-end text-popover-title">
                          {show(column, t[kind], t.currency)}
                        </dd>
                      </Fragment>
                    ))}
                </dl>
              )}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
