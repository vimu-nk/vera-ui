import type { ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import type { ItemListItem } from "./item-list";

/** Finds what the arrow keys go to. */
const ROW = "[data-item-row]";

/** The look that the rows of an Item List and a Reorder List share. */
export const itemRow = (divided: boolean, interactive: boolean) =>
  cn(
    "group/item relative flex min-w-0 items-center gap-3 px-3 py-2.5 compact:py-1.5",
    // In a Container the rows begin right under its title.
    "in-data-[flush]:px-4 compact:in-data-[flush]:px-3",
    "transition-colors duration-fast-02",
    divided && "border-b border-item-divider last:border-b-0",
    interactive && "hover:bg-item-background-hover active:bg-item-background-active",
    "data-[selected]:bg-item-background-selected",
  );

/** For the link or button in the title: it covers the whole row. */
export const itemCover = cn(
  "min-w-0 text-start outline-none after:absolute after:inset-0 after:rounded-item after:content-['']",
  "focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus",
);

/** Up, Down, Home and End go from row to row. */
export function moveBetweenRows(
  list: HTMLElement | null,
  event: { key: string; target: EventTarget; preventDefault: () => void },
): void {
  const at = (event.target as HTMLElement).closest<HTMLElement>(ROW);
  if (!at) return;
  const rows = [...(list?.querySelectorAll<HTMLElement>(ROW) ?? [])];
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
}

/** What a row shows. `children` is the title, as text, a link or a button. */
export function ItemContent({
  item,
  titleId,
  children,
}: {
  item: Pick<ItemListItem, "icon" | "start" | "description" | "end">;
  titleId?: string;
  children: ReactNode;
}): ReactElement {
  return (
    <>
      {item.start ?? (item.icon && <Icon icon={item.icon} className="shrink-0 text-item-icon" />)}
      <span className="flex min-w-0 flex-1 flex-col">
        <span
          id={titleId}
          className="flex min-w-0 type-body-compact-01 font-medium text-item-title"
        >
          {children}
        </span>
        {item.description && (
          <span className="truncate type-helper-01 text-item-description">{item.description}</span>
        )}
      </span>
      {item.end && (
        <span className="flex shrink-0 items-center gap-2 type-body-compact-01 text-item-description tabular-nums [&_a]:relative [&_a]:z-1 [&_button]:relative [&_button]:z-1">
          {item.end}
        </span>
      )}
    </>
  );
}
