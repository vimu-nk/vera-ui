import { type ReactElement, type ReactNode, useId, useState } from "react";
import { Button } from "../button/button";
import { useFormat } from "../formatted-value/format-provider";
import { type FormatValueOptions, formatValue } from "../formatted-value/formatted-value";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { NavAnchor } from "../lib/nav-link";
import { useWords } from "../lib/use-words";
import { RollingNumber } from "../rolling-number/rolling-number";
import { barListWords } from "./words";

export interface BarListItem {
  /** Names it for React and for `onSelect`. @default the label */
  id?: string;
  label: string;
  value: number;
  /** A second, quieter line. */
  description?: ReactNode;
  icon?: ReactNode;
  href?: string;
}

export interface BarListProps {
  /** What is ranked, in Title Case: "Busiest Branches". */
  label: string;
  items: readonly BarListItem[];
  format?: FormatValueOptions;
  /** Highest first, or the order you give. @default "highest" */
  sort?: "highest" | "lowest" | "none";
  /** How many to show before Show All. @default all */
  limit?: number;
  /** Adds each one's share of the total. */
  showShare?: boolean;
  /** Makes each row a button. */
  onSelect?: (item: BarListItem) => void;
  className?: string;
}

/**
 * A ranked list with a bar behind each row: top customers, busiest branches, biggest costs. The
 * names get the full width, which a bar chart on a phone cannot give them.
 */
export function BarList({
  label,
  items,
  format,
  sort = "highest",
  limit,
  showShare = false,
  onSelect,
  className,
}: BarListProps): ReactElement {
  const words = useWords("barList", barListWords);
  const settings = useFormat();
  const listId = useId();
  const [all, setAll] = useState(false);
  const order =
    sort === "none"
      ? [...items]
      : [...items].sort((a, b) => (sort === "highest" ? b.value - a.value : a.value - b.value));
  const top = Math.max(...items.map((item) => item.value), 0);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const shown = all || limit === undefined ? order : order.slice(0, limit);
  const inside = (item: BarListItem) => (
    <>
      <span
        aria-hidden="true"
        style={{ width: `${top > 0 ? Math.max(0, (item.value / top) * 100) : 0}%` }}
        className={cn(
          "absolute inset-y-0 start-0 -z-1 min-w-0.5 rounded-ranking bg-ranking-bar/50",
          "transition-[width,background-color] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
          "group-hover/row:bg-ranking-bar-hover/80",
        )}
      />
      <span className="flex min-w-0 items-center gap-2 px-2 py-1.5">
        {item.icon && <span className="flex shrink-0 text-ranking-icon">{item.icon}</span>}
        <span className="min-w-0">
          <span
            className="block truncate text-ranking-text"
            {...hint(item.label, { whenCut: true })}
          >
            {item.label}
          </span>
          {item.description && (
            <span className="block truncate type-helper-01 text-ranking-description">
              {item.description}
            </span>
          )}
        </span>
      </span>
    </>
  );
  const press =
    "relative isolate block w-full min-w-0 cursor-pointer rounded-ranking text-start outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus";
  return (
    <div className={cn("flex w-full flex-col items-start gap-2", className)}>
      <ol
        id={listId}
        aria-label={label}
        className="flex w-full flex-col gap-1 type-body-compact-01"
      >
        {shown.map((item) => (
          <li
            key={item.id ?? item.label}
            className="group/row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"
          >
            {item.href ? (
              <NavAnchor
                href={item.href}
                onClick={onSelect ? () => onSelect(item) : undefined}
                className={press}
              >
                {inside(item)}
              </NavAnchor>
            ) : onSelect ? (
              <button type="button" onClick={() => onSelect(item)} className={press}>
                {inside(item)}
              </button>
            ) : (
              <span className="relative isolate block min-w-0">{inside(item)}</span>
            )}
            <span className="flex gap-2 text-end tabular-nums">
              <span className="font-semibold text-ranking-value">
                <RollingNumber {...format} value={item.value} />
              </span>
              {showShare && (
                <span className="w-9 text-ranking-description">
                  {formatValue(
                    total ? item.value / total : 0,
                    { type: "percent", decimals: 0 },
                    settings,
                  )}
                </span>
              )}
            </span>
          </li>
        ))}
      </ol>
      {limit !== undefined && items.length > limit && (
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={all}
          aria-controls={listId}
          onClick={() => setAll(!all)}
        >
          {all ? words.showTop(limit ?? items.length) : words.showAll(items.length)}
        </Button>
      )}
    </div>
  );
}
