import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { type ReactElement, type ReactNode, useId, useRef } from "react";
import { CheckMark, checkboxBoxStyles } from "../checkbox/checkbox";
import type { IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";
import { ItemContent, itemCover, itemRow, moveBetweenRows } from "./item-row";

export interface ItemListItem {
  id: string;
  /** What the row is about. */
  title: ReactNode;
  /** A second, quieter line. */
  description?: ReactNode;
  /** An icon before the text. */
  icon?: IconComponent;
  /** Something else before the text, such as an Avatar. */
  start?: ReactNode;
  /** At the end of the row: a date, an amount, a Lozenge or an Icon Button. */
  end?: ReactNode;
  /** Makes the row a link. */
  href?: string;
  disabled?: boolean;
}

export interface ItemListProps {
  /** The rows, in order. */
  items: readonly ItemListItem[];
  /** Names the list for screen readers: "Leave Requests". */
  label: string;
  /**
   * `single` marks one row, for a list beside the details it opens. `multiple` gives every row a
   * checkbox. @default "none"
   */
  selection?: "none" | "single" | "multiple";
  /** The `id` of each chosen row. */
  selected?: readonly string[];
  /** Called with the `id` of every chosen row. */
  onSelectedChange?: (selected: string[]) => void;
  /** Runs when a row is pressed, for rows with no `href` and no selection. */
  onItemPress?: (id: string) => void;
  /** Lines between rows. @default true */
  divided?: boolean;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  /** After the last row, such as a Load More button. */
  footer?: ReactNode;
  className?: string;
}

/**
 * Rows of things: an icon or avatar, a title, a description and something at the end. For short
 * lists that need no columns. Up and down arrows move between rows that can be pressed.
 */
export function ItemList({
  items,
  label,
  selection = "none",
  selected = [],
  onSelectedChange,
  onItemPress,
  divided = true,
  empty,
  footer,
  className,
}: ItemListProps): ReactElement {
  const list = useRef<HTMLUListElement>(null);
  const base = useId();
  const single = selection === "single";
  const multiple = selection === "multiple";

  const toggle = (id: string, on: boolean) =>
    onSelectedChange?.(on ? [...selected, id] : selected.filter((each) => each !== id));

  if (items.length === 0 && empty) return <div className={className}>{empty}</div>;

  return (
    <div className={cn("min-w-0", className)}>
      <ul
        ref={list}
        aria-label={label}
        onKeyDown={(event) => moveBetweenRows(list.current, event)}
        className="relative flex flex-col"
      >
        {single && (
          <Marker
            as="li"
            axis="y"
            watch={selected[0]}
            inset={8}
            className="left-0 z-1 rounded-full bg-item-marker"
          />
        )}
        {items.map((item, index) => {
          const chosen = selected.includes(item.id);
          const press =
            !item.disabled && !item.href && (single || onItemPress)
              ? () => (single ? onSelectedChange?.([item.id]) : onItemPress?.(item.id))
              : undefined;
          const titleId = `${base}-${index}`;
          const interactive = !item.disabled && Boolean(press || item.href || multiple);
          return (
            <li
              key={item.id}
              data-nav-current={single && chosen ? "true" : undefined}
              data-selected={chosen || undefined}
              className={cn(itemRow(divided, interactive), item.disabled && "opacity-50")}
            >
              {multiple && (
                <BaseCheckbox.Root
                  data-item-row=""
                  checked={chosen}
                  disabled={item.disabled}
                  onCheckedChange={(on) => toggle(item.id, on)}
                  aria-labelledby={titleId}
                  className={checkboxBoxStyles({
                    class: cn(
                      "static",
                      item.href
                        ? "relative z-1"
                        : "before:inset-0 before:rounded-item focus-visible:outline-0 focus-visible:before:outline-2 focus-visible:before:-outline-offset-2 focus-visible:before:outline-focus",
                      "data-[disabled]:opacity-100",
                    ),
                  })}
                >
                  <CheckMark />
                </BaseCheckbox.Root>
              )}
              <ItemContent item={item} titleId={titleId}>
                {item.href && !item.disabled ? (
                  <NavAnchor
                    data-item-row={multiple ? undefined : ""}
                    href={item.href}
                    className={itemCover}
                  >
                    <span className="block truncate">{item.title}</span>
                  </NavAnchor>
                ) : press ? (
                  <button
                    type="button"
                    data-item-row=""
                    aria-current={single ? chosen || undefined : undefined}
                    onClick={press}
                    className={cn(itemCover, "cursor-pointer")}
                  >
                    <span className="block truncate">{item.title}</span>
                  </button>
                ) : (
                  <span className="truncate">{item.title}</span>
                )}
              </ItemContent>
            </li>
          );
        })}
      </ul>
      {footer && (
        <div className="px-3 py-2 in-data-[flush]:px-4 compact:in-data-[flush]:px-3">{footer}</div>
      )}
    </div>
  );
}
