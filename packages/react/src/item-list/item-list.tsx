import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { type KeyboardEvent, type ReactElement, type ReactNode, useId, useRef } from "react";
import { CheckMark, checkboxBoxStyles } from "../checkbox/checkbox";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { Marker } from "../lib/marker";
import { NavAnchor } from "../lib/nav-link";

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

const ROW = "[data-item-row]";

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

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const at = (event.target as HTMLElement).closest<HTMLElement>(ROW);
    if (!at) return;
    const rows = [...(list.current?.querySelectorAll<HTMLElement>(ROW) ?? [])];
    const from = rows.indexOf(at);
    const to = {
      ArrowDown: from + 1,
      ArrowUp: from - 1,
      Home: 0,
      End: rows.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    rows[Math.min(Math.max(to, 0), rows.length - 1)]?.focus();
  };

  const toggle = (id: string, on: boolean) =>
    onSelectedChange?.(on ? [...selected, id] : selected.filter((each) => each !== id));

  if (items.length === 0 && empty) return <div className={className}>{empty}</div>;

  return (
    <div className={cn("min-w-0", className)}>
      <ul ref={list} aria-label={label} onKeyDown={onKeyDown} className="relative flex flex-col">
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
          const cover = cn(
            "min-w-0 text-start outline-none after:absolute after:inset-0 after:rounded-item after:content-['']",
            "focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus",
          );
          return (
            <li
              key={item.id}
              data-nav-current={single && chosen ? "true" : undefined}
              data-selected={chosen || undefined}
              className={cn(
                "group/item relative flex min-w-0 items-center gap-3 px-3 py-2.5 compact:py-1.5",
                "transition-colors duration-fast-02",
                divided && "border-b border-item-divider last:border-b-0",
                interactive && "hover:bg-item-background-hover active:bg-item-background-active",
                "data-[selected]:bg-item-background-selected",
                item.disabled && "opacity-50",
              )}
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
              {item.start ??
                (item.icon && <Icon icon={item.icon} className="shrink-0 text-item-icon" />)}
              <span className="flex min-w-0 flex-1 flex-col">
                <span
                  id={titleId}
                  className="flex min-w-0 type-body-compact-01 font-medium text-item-title"
                >
                  {item.href && !item.disabled ? (
                    <NavAnchor
                      data-item-row={multiple ? undefined : ""}
                      href={item.href}
                      className={cover}
                    >
                      <span className="block truncate">{item.title}</span>
                    </NavAnchor>
                  ) : press ? (
                    <button
                      type="button"
                      data-item-row=""
                      aria-current={single ? chosen || undefined : undefined}
                      onClick={press}
                      className={cn(cover, "cursor-pointer")}
                    >
                      <span className="block truncate">{item.title}</span>
                    </button>
                  ) : (
                    <span className="truncate">{item.title}</span>
                  )}
                </span>
                {item.description && (
                  <span className="truncate type-helper-01 text-item-description">
                    {item.description}
                  </span>
                )}
              </span>
              {item.end && (
                <span className="flex shrink-0 items-center gap-2 type-body-compact-01 text-item-description tabular-nums [&_a]:relative [&_a]:z-1 [&_button]:relative [&_button]:z-1">
                  {item.end}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {footer && <div className="px-3 py-2">{footer}</div>}
    </div>
  );
}
