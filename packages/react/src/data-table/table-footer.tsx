import type { ReactElement, ReactNode } from "react";
import { Button } from "../button/button";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { Pagination } from "../pagination/pagination";
import { type AnyTable, countOf, useTableContext } from "./context";
import { dataTableWords, tableFooterWords } from "./words";

export interface TableFooterProps {
  /** Something quiet at the start, such as a Freshness. */
  children?: ReactNode;
  table?: AnyTable;
  className?: string;
}

/**
 * The strip under the rows: which rows are on screen and how to see more, as pages, a Load More
 * button or a plain count.
 */
export function TableFooter({ children, table: given, className }: TableFooterProps): ReactElement {
  const write = useCount();
  const words = useWords("tableFooter", tableFooterWords);
  const { groupNoun } = useWords("dataTable", dataTableWords);
  const table = useTableContext(given, "TableFooter");
  const { paging = "pages", pageSizes = [25, 50, 100], loading, server } = table.options;
  const { matchedCount, pageRows, total, noun } = table;
  const [one, many] = noun;
  const sizes = pageSizes.includes(table.view.pageSize)
    ? pageSizes
    : [...pageSizes, table.view.pageSize].sort((a, b) => a - b);
  const of =
    matchedCount === undefined
      ? countOf(pageRows.length, noun, table.settings.locale)
      : table.filtered && total !== undefined && total !== matchedCount
        ? words.some(write(matchedCount), countOf(total, noun, table.settings.locale))
        : countOf(matchedCount, noun, table.settings.locale);
  // While rows are grouped, closed groups take no room, so the pages count fewer rows.
  const inGroups =
    table.view.groupBy.length > 0 && table.groups > 0
      ? countOf(table.groups, groupNoun, table.settings.locale)
      : null;
  const paged = paging === "pages" && !(inGroups && table.pageable === 0);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-table-border px-3 py-1.5 type-body-compact-01 text-table-text-muted",
        className,
      )}
    >
      {children}
      {inGroups && (
        <span className="flex min-h-control-md items-center tabular-nums">
          {paged ? inGroups : words.inGroups(of, inGroups)}
        </span>
      )}
      {!paged && paging === "pages" ? null : paged ? (
        <Pagination
          page={table.page}
          onPageChange={table.setPage}
          pageSize={table.view.pageSize}
          total={table.pageable}
          hasNext={server?.hasNext}
          rowsOnPage={loading ? undefined : pageRows.length}
          pageSizes={sizes}
          onPageSizeChange={(pageSize) => table.setView({ pageSize })}
          noun={table.pageable === 1 ? one : many}
          aria-label={words.pagesOf(many)}
          className="min-w-0 flex-1"
        />
      ) : paging === "more" ? (
        <div className="flex min-h-control-md flex-1 flex-wrap items-center justify-between gap-2">
          <span className="tabular-nums">
            {inGroups
              ? null
              : matchedCount !== undefined && table.hasMore
                ? words.some(
                    write(pageRows.length),
                    countOf(matchedCount, noun, table.settings.locale),
                  )
                : of}
          </span>
          {table.hasMore && (
            <Button
              variant="secondary"
              size="sm"
              loading={loading}
              onClick={() => table.setPage(table.page + 1)}
            >
              {words.more}
            </Button>
          )}
        </div>
      ) : (
        !inGroups && <span className="flex min-h-control-md items-center tabular-nums">{of}</span>
      )}
    </div>
  );
}
