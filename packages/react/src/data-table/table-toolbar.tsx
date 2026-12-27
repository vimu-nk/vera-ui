import { type ReactElement, type ReactNode, useMemo } from "react";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { SearchInput } from "../search-input/search-input";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import { type AnyTable, useTableContext } from "./context";
import { isSortable } from "./filters";
import type { DataTableColumn } from "./types";
import { labelFor, sortWords, typeOf } from "./values";
import { dataTableWords } from "./words";

export interface TableToolbarProps {
  /** A heading, in Title Case, when the page does not already name the table. */
  title?: ReactNode;
  /** At the very start, usually SavedViews. */
  start?: ReactNode;
  /** The search box. @default true */
  search?: boolean;
  /** Says what can be searched: "Search Invoices". */
  searchPlaceholder?: string;
  /** Focuses the search from anywhere on the page, for example `["/"]`. */
  searchShortcut?: readonly string[];
  /** A column with a few options, always one press away with a count beside each: "status". */
  quickFilter?: string;
  /** Tools at the end: TableSettings, ExportMenu, and the main action last. */
  children?: ReactNode;
  /** A second row, usually the FilterBar. */
  filters?: ReactNode;
  table?: AnyTable;
  className?: string;
}

/**
 * The strip above the rows: find on the left, tools on the right, filters underneath. It wraps
 * on narrow screens, where it also offers sorting, because cards have no headers to press.
 */
export function TableToolbar({
  title,
  start,
  search = true,
  searchPlaceholder,
  searchShortcut,
  quickFilter,
  children,
  filters,
  table: given,
  className,
}: TableToolbarProps): ReactElement {
  const table = useTableContext(given, "TableToolbar");
  const words = useWords("dataTable", dataTableWords);
  const quick = quickFilter ? table.column(quickFilter) : undefined;
  return (
    <div
      className={cn(
        "flex flex-col gap-2.5 border-b border-table-divider px-3 py-2.5 compact:gap-1.5 compact:py-1.5",
        className,
      )}
    >
      {/* The Bulk Action Bar takes the place of this row, and leaves the filters in sight. */}
      <div
        data-table-tools=""
        className="inert:invisible flex flex-wrap items-center gap-x-3 gap-y-2"
      >
        {title && <h2 className="type-heading-02 text-table-header-text-active">{title}</h2>}
        {start}
        {search && (
          <SearchInput
            aria-label={searchPlaceholder ?? words.search}
            placeholder={searchPlaceholder ?? words.search}
            shortcut={table.narrow ? undefined : searchShortcut}
            value={table.view.search}
            onChange={(event) => table.setView({ search: event.currentTarget.value })}
            className={table.narrow ? "order-1 w-full basis-full" : "w-64"}
          />
        )}
        {quick && <QuickFilter table={table} column={quick} />}
        {table.cards && <CardSort table={table} />}
        {children && <div className="ms-auto flex flex-wrap items-center gap-1.5">{children}</div>}
      </div>
      {filters}
    </div>
  );
}

function QuickFilter({
  table,
  column,
}: {
  table: AnyTable;
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  column: DataTableColumn<any>;
}): ReactElement {
  const write = useCount();
  const words = useWords("dataTable", dataTableWords);
  const { options, view } = table;
  const { server } = options;
  const { countsFor } = table;
  const counts = useMemo(() => countsFor(column.id), [countsFor, column.id]);
  const known = !server || counts.size > 0;
  const total = [...counts.values()].reduce((sum, each) => sum + each, 0);
  const filter = view.filters.find((each) => each.column === column.id);
  const list = Array.isArray(filter?.value) ? filter.value : [];
  // Another kind of filter on this column shows as nothing chosen here.
  const value = !filter
    ? ""
    : filter.operator === "any-of" && list.length === 1
      ? String(list[0])
      : "other";
  const items = [
    { value: "", label: words.all, count: known ? total : undefined },
    ...(column.options ?? []).map((option) => ({
      value: option.value,
      label: labelFor(column, option.value, table.settings),
      count: known ? (counts.get(option.value) ?? 0) : undefined,
    })),
  ];
  const change = (next: string | string[] | null) => {
    if (!next) table.removeFilter(column.id);
    else table.setFilter({ column: column.id, operator: "any-of", value: [String(next)] });
  };
  if (table.narrow || items.length > 6) {
    return (
      <Select
        aria-label={column.header}
        items={items.map((item) => ({
          value: item.value || "all",
          label: item.count === undefined ? item.label : `${item.label} (${write(item.count)})`,
        }))}
        value={value || "all"}
        placeholder={column.header}
        onValueChange={(next) => change(next === "all" ? null : next)}
        className={cn("w-auto min-w-32", table.narrow && "order-2 flex-1")}
      />
    );
  }
  return (
    <SegmentedControl
      aria-label={column.header}
      options={items}
      value={value}
      onValueChange={change}
    />
  );
}

/** Sorting for phone cards. */
function CardSort({ table }: { table: AnyTable }): ReactElement {
  const { sortBy } = useWords("dataTable", dataTableWords);
  const [first] = table.view.sort;
  const items = table.columns.filter(isSortable).flatMap((column) => {
    const ways = sortWords(typeOf(column), Boolean(column.options), table.settings);
    return ways.map((word, i) => ({
      value: `${i ? "desc" : "asc"}:${column.id}`,
      label: `${column.header}, ${word}`,
    }));
  });
  return (
    <Select
      aria-label={sortBy}
      placeholder={sortBy}
      items={items}
      value={first ? `${first.desc ? "desc" : "asc"}:${first.id}` : null}
      onValueChange={(next) => {
        const [way, ...id] = String(next).split(":");
        table.sortBy(id.join(":"), way === "desc" ? "desc" : "asc");
      }}
      className={cn("w-auto min-w-32", table.narrow && "order-2 flex-1")}
    />
  );
}
