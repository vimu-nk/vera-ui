import {
  CaretDoubleLeft,
  CaretDoubleRight,
  CaretLeft,
  CaretLineLeft,
  CaretLineRight,
  CaretRight,
  DotsThree,
} from "@phosphor-icons/react";
import { type ComponentProps, type ReactElement, useId, useRef, useState } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { inputBoxStyles, inputWidth } from "../lib/input-styles";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { Select } from "../select/select";
import { paginationWords } from "./words";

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
  /**
   * How many rows this page really has, when `total` is not known. The last page is often shorter
   * than the others, and without this it shows no range.
   */
  rowsOnPage?: number;
  /** Page sizes people can choose from. Give it with `onPageSizeChange`. */
  pageSizes?: readonly number[];
  /** Called with the new number of rows. Go back to page 1 as well. */
  onPageSizeChange?: (size: number) => void;
  /** What is listed, in lowercase: "invoices". @default "rows" */
  noun?: string;
  /** Gives every page its own address, so pages can be shared and opened in a new tab. */
  hrefFor?: (page: number) => string;
  /** Buttons to the first and the last page, once there are more than seven. @default true */
  firstLast?: boolean;
  /** A box to type a page number in, once there are more than seven. @default true */
  pageBox?: boolean;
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
/** Beside the page box, the four arrows give up some width on the smallest phones. */
const tight = "max-md:w-control-lg max-md:min-w-control-md max-md:*:w-full max-md:*:min-w-0";

/**
 * Moves through a long list page by page, and says which rows are on screen. In a long list people
 * can also type a page, jump to either end, or skip five pages with the dots. Phones show "Page 2
 * of 40" between the arrows.
 */
export function Pagination({
  page,
  onPageChange,
  pageSize,
  total,
  hasNext,
  rowsOnPage,
  pageSizes,
  onPageSizeChange,
  noun: givenNoun,
  hrefFor,
  firstLast = true,
  pageBox = true,
  className,
  "aria-label": label,
}: PaginationProps): ReactElement {
  const n = useCount();
  const words = useWords("pagination", paginationWords);
  const noun = givenNoun ?? words.noun;
  const sizeId = useId();
  const count = total === undefined ? undefined : Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  const last =
    total === undefined ? first - 1 + (rowsOnPage ?? pageSize) : Math.min(page * pageSize, total);
  const more = count === undefined ? Boolean(hasNext) : page < count;
  // A last page of unknown length: a guess would be wrong more often than right.
  const unknown = total === undefined && rowsOnPage === undefined && !more;
  // With seven pages or fewer, every page is already one press away.
  const long = count !== undefined && count > 7;
  const jumps = long && firstLast;

  const go = (next: number) => {
    onPageChange?.(next);
    announce(`${words.page(n(next), count === undefined ? undefined : n(count))}.`);
  };
  const link = (to: number, enabled = true): ComponentProps<"a"> => ({
    href: enabled ? hrefFor?.(to) : undefined,
    onClick: enabled ? () => go(to) : undefined,
  });

  const where =
    long && pageBox ? (
      <PageBox page={page} count={count} onGo={go} hrefFor={hrefFor} />
    ) : (
      words.page(n(page), count === undefined ? undefined : n(count))
    );

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 type-body-compact-01 text-pager-text",
        className,
      )}
    >
      <div className="flex items-center gap-4 max-md:w-full max-md:justify-between">
        {!unknown && (
          <span className="tabular-nums">
            {last < first
              ? words.none(noun)
              : withNode(
                  (rows) => words.range(rows, noun, total === undefined ? undefined : n(total)),
                  <span className="font-medium text-pager-page-text">
                    {first === last ? n(first) : `${n(first)}–${n(last)}`}
                  </span>,
                )}
          </span>
        )}
        {pageSizes && onPageSizeChange && (
          <span className="flex items-center gap-2">
            <span id={sizeId}>{words.perPage}</span>
            <Select
              size="sm"
              aria-label={words.nounPerPage(noun)}
              items={pageSizes.map((size) => ({ value: String(size), label: String(size) }))}
              value={String(pageSize)}
              onValueChange={(next) => onPageSizeChange(Number(next))}
              className="w-18"
            />
          </span>
        )}
      </div>
      <nav aria-label={label ?? words.label} className="max-md:w-full">
        <ul className="relative flex items-center gap-0.5 max-md:justify-between">
          {jumps && (
            <li className={tight}>
              <Cell {...link(1, page > 1)} disabled={page <= 1} aria-label={words.firstPage}>
                <Icon icon={CaretLineLeft} size="sm" />
              </Cell>
            </li>
          )}
          <li className={cn(jumps && tight)}>
            <Cell
              {...link(page - 1, page > 1)}
              disabled={page <= 1}
              aria-label={words.previousPage}
            >
              <Icon icon={CaretLeft} size="sm" />
              {!jumps && <span className="pe-1 md:hidden">{words.previous}</span>}
            </Cell>
          </li>
          <li className={cn("tabular-nums", count !== undefined && "md:hidden", "px-1")}>
            {where}
          </li>
          {count !== undefined &&
            pageSlots(page, count).map((slot) => {
              if (typeof slot === "number") {
                const on = slot === page;
                return (
                  <li key={slot} data-nav-current={on || undefined} className="max-md:hidden">
                    <Cell
                      {...link(slot)}
                      aria-label={words.page(String(slot))}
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
                    aria-label={back ? words.backFive : words.forwardFive}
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
          <li className={cn(jumps && tight)}>
            <Cell {...link(page + 1, more)} disabled={!more} aria-label={words.nextPage}>
              {!jumps && <span className="ps-1 md:hidden">{words.next}</span>}
              <Icon icon={CaretRight} size="sm" />
            </Cell>
          </li>
          {jumps && (
            <li className={tight}>
              <Cell {...link(count, more)} disabled={!more} aria-label={words.lastPage}>
                <Icon icon={CaretLineRight} size="sm" />
              </Cell>
            </li>
          )}
          {long && pageBox && <li className="ps-3 tabular-nums max-md:hidden">{where}</li>}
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

/** "Page 2 of 40", where people can type over the 2. */
function PageBox({
  page,
  count,
  onGo,
  hrefFor,
}: {
  page: number;
  count: number;
  onGo: (page: number) => void;
  hrefFor?: (page: number) => string;
}): ReactElement {
  const n = useCount();
  const words = useWords("pagination", paginationWords);
  const [typed, setTyped] = useState<string | null>(null);
  const link = useRef<HTMLSpanElement>(null);
  const wanted = Number((typed ?? "").replace(/\D/g, ""));
  // A number past the end means the last page.
  const to = wanted ? Math.min(wanted, count) : page;
  const go = () => {
    setTyped(null);
    if (to === page) return;
    const anchor = link.current?.querySelector("a");
    if (anchor) anchor.click();
    else onGo(to);
  };
  const { input, style } = inputWidth(Math.max(2, String(count).length));
  const styles = inputBoxStyles({ size: "sm" });
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      {withNode(
        (box) => words.page(box, n(count)),
        <span className={cn(styles.box(), "w-fit px-2 max-md:h-control-lg")}>
          <input
            aria-label={words.goToPage}
            inputMode="numeric"
            autoComplete="off"
            value={typed ?? String(page)}
            onChange={(event) => setTyped(event.currentTarget.value)}
            onFocus={(event) => event.currentTarget.select()}
            // Number keyboards on phones have no Enter key, so leaving the box also goes there.
            onBlur={go}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                // Never sends a form around the list.
                event.preventDefault();
                go();
              } else if (event.key === "Escape" && typed !== null) {
                event.stopPropagation();
                setTyped(null);
              }
            }}
            style={style}
            className={cn(styles.input(), input, "text-center")}
          />
        </span>,
      )}
      {/* The app's own link opens the page, so its router and the address follow. */}
      {hrefFor && (
        <span ref={link} hidden>
          <NavAnchor href={hrefFor(to)} onClick={() => onGo(to)}>
            {words.page(String(to))}
          </NavAnchor>
        </span>
      )}
    </span>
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
