import {
  CaretDoubleLeft,
  CaretDoubleRight,
  CaretLeft,
  CaretRight,
  DotsThree,
} from "@phosphor-icons/react";
import { type ComponentProps, type ReactElement, useId } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";
import { announce } from "../live-announcer/live-announcer";
import { Select } from "../select/select";

export interface PaginationProps {
  /** The page on screen, from 1. */
  page: number;
  /** Called with the page to open. Leave out when the pages are links. */
  onPageChange?: (page: number) => void;
  /** Rows on a page. */
  pageSize: number;
  /** All rows. Leave out when counting them is too slow; give `hasNext` instead. */
  total?: number;
  /** Whether there is a page after this one, when `total` is not known. */
  hasNext?: boolean;
  /** Page sizes people can choose from. Give it with `onPageSizeChange`. */
  pageSizes?: readonly number[];
  /** Called with the new number of rows. Go back to page 1 as well. */
  onPageSizeChange?: (size: number) => void;
  /** What is listed, in lowercase: "invoices". @default "rows" */
  noun?: string;
  /** Gives every page its own address, so pages can be shared and opened in a new tab. */
  hrefFor?: (page: number) => string;
  /** Names it for screen readers, when a page has several. @default "Pages" */
  "aria-label"?: string;
  className?: string;
}

type Slot = number | "back" | "forward";

/** Always the same number of slots, so the buttons never move under the pointer. */
export function pageSlots(page: number, count: number): Slot[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "forward", count];
  if (page >= count - 3) return [1, "back", count - 4, count - 3, count - 2, count - 1, count];
  return [1, "back", page - 1, page, page + 1, "forward", count];
}

const cell = [
  "flex h-control-md min-w-control-md cursor-pointer select-none items-center justify-center rounded-control px-1.5 text-pager-page-text no-underline tabular-nums outline-none",
  "type-body-compact-01 transition-colors duration-fast-02 hover:bg-pager-page-background-hover active:bg-pager-page-background-active",
  "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent",
  "max-md:h-control-lg max-md:min-w-control-lg",
].join(" ");

/**
 * Moves through a long list page by page, and says which rows are on screen. Jumping over many
 * pages, the dots skip five at a time. Phones show Previous and Next with "Page 2 of 40".
 */
export function Pagination({
  page,
  onPageChange,
  pageSize,
  total,
  hasNext,
  pageSizes,
  onPageSizeChange,
  noun = "rows",
  hrefFor,
  className,
  "aria-label": label = "Pages",
}: PaginationProps): ReactElement {
  const n = useCount();
  const sizeId = useId();
  const count = total === undefined ? undefined : Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  const last = total === undefined ? page * pageSize : Math.min(page * pageSize, total);
  const more = count === undefined ? Boolean(hasNext) : page < count;

  const go = (next: number) => {
    onPageChange?.(next);
    announce(count === undefined ? `Page ${n(next)}.` : `Page ${n(next)} of ${n(count)}.`);
  };
  const link = (to: number, enabled = true): ComponentProps<"a"> => ({
    href: enabled ? hrefFor?.(to) : undefined,
    onClick: enabled ? () => go(to) : undefined,
  });

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 type-body-compact-01 text-pager-text",
        className,
      )}
    >
      <div className="flex items-center gap-4 max-md:w-full max-md:justify-between">
        <span className="tabular-nums">
          {total === 0 ? (
            `No ${noun}`
          ) : (
            <>
              <span className="font-medium text-pager-page-text">
                {first === last ? n(first) : `${n(first)}–${n(last)}`}
              </span>
              {total !== undefined && ` of ${n(total)}`} {noun}
            </>
          )}
        </span>
        {pageSizes && onPageSizeChange && (
          <span className="flex items-center gap-2">
            <span id={sizeId}>Per Page</span>
            <Select
              size="sm"
              aria-label={`${noun[0]?.toUpperCase()}${noun.slice(1)} Per Page`}
              items={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
              value={String(pageSize)}
              onValueChange={(next) => onPageSizeChange(Number(next))}
              className="w-18"
            />
          </span>
        )}
      </div>
      <nav aria-label={label} className="max-md:w-full">
        <ul className="relative flex items-center gap-0.5 max-md:justify-between">
          <li>
            <Cell {...link(page - 1, page > 1)} disabled={page <= 1} aria-label="Previous Page">
              <Icon icon={CaretLeft} size="sm" />
              <span className="pe-1 md:hidden">Previous</span>
            </Cell>
          </li>
          <li className={cn("tabular-nums", count !== undefined && "md:hidden", "px-2")}>
            Page {n(page)}
            {count !== undefined && ` of ${n(count)}`}
          </li>
          {count !== undefined &&
            pageSlots(page, count).map((slot) => {
              if (typeof slot === "number") {
                const on = slot === page;
                return (
                  <li key={slot} data-nav-current={on || undefined} className="max-md:hidden">
                    <Cell
                      {...link(slot)}
                      aria-label={`Page ${slot}`}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        on &&
                          "bg-pager-page-background-selected font-semibold text-pager-page-text-selected hover:bg-pager-page-background-selected",
                      )}
                    >
                      {n(slot)}
                    </Cell>
                  </li>
                );
              }
              const back = slot === "back";
              const to = back ? Math.max(1, page - 5) : Math.min(count, page + 5);
              return (
                <li key={slot} className="max-md:hidden">
                  <Cell
                    {...link(to)}
                    aria-label={back ? "Back Five Pages" : "Forward Five Pages"}
                    className="group/skip text-pager-text"
                  >
                    <Icon
                      icon={DotsThree}
                      size="sm"
                      weight="bold"
                      className="group-hover/skip:hidden group-focus-visible/skip:hidden"
                    />
                    <Icon
                      icon={back ? CaretDoubleLeft : CaretDoubleRight}
                      size="sm"
                      className="hidden group-hover/skip:block group-focus-visible/skip:block"
                    />
                  </Cell>
                </li>
              );
            })}
          <li>
            <Cell {...link(page + 1, more)} disabled={!more} aria-label="Next Page">
              <span className="ps-1 md:hidden">Next</span>
              <Icon icon={CaretRight} size="sm" />
            </Cell>
          </li>
          <Marker
            as="li"
            axis="x"
            watch={page}
            inset={8}
            className="bottom-0 h-0.5 rounded-full bg-pager-marker"
          />
        </ul>
      </nav>
    </div>
  );
}

/** A link when pages have addresses, a button otherwise. */
function Cell({
  disabled,
  href,
  onClick,
  className,
  ...rest
}: ComponentProps<"a"> & { disabled?: boolean }) {
  const classes = cn(cell, className);
  if (href) return <NavAnchor {...rest} href={href} onClick={onClick} className={classes} />;
  return (
    <button
      type="button"
      {...(rest as ComponentProps<"button">)}
      // Stays focusable at the last page, so the keyboard does not lose its place.
      aria-disabled={disabled || undefined}
      onClick={onClick as unknown as ComponentProps<"button">["onClick"]}
      className={classes}
    />
  );
}
