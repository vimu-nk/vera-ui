import { Plus, SealCheck, X } from "@phosphor-icons/react";
import {
  type CSSProperties,
  Fragment,
  type ReactElement,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { DataCell } from "../data-table/cells";
import type { DataTableColumn } from "../data-table/types";
import { cellValue, isEmpty, isNumeric, textOf } from "../data-table/values";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { InfoTip } from "../info-tip/info-tip";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { Switch } from "../switch/switch";
import { comparisonTableWords } from "./words";

/** One thing to compare: a Data Table column, so one definition serves both. */
export type ComparisonFact<Item> = DataTableColumn<Item> & {
  /** Which way is better. The best value gets a mark, unless they are all the same. */
  better?: "higher" | "lower";
};

export interface ComparisonTableProps<Item> {
  /** What is being compared, for screen readers: "Delivery Plans". */
  label: string;
  /** Two to five records. With more, let people choose which ones first. */
  items: readonly Item[];
  /** A steady id for each record. */
  itemId: (item: Item) => string;
  /** The name at the top of its column. */
  itemName: (item: Item) => string;
  /** Under the name: a price, a photo, a status. */
  itemHeader?: (item: Item) => ReactNode;
  /** At the bottom of its column, usually one button. */
  itemAction?: (item: Item) => ReactNode;
  /** The facts, one row each. Facts with the same `headerGroup` sit under one heading. */
  facts: readonly ComparisonFact<Item>[];
  /** Hides facts that are the same for all. Leave out to let the table look after it. */
  onlyDifferences?: boolean;
  /** Whether it starts with only the facts that differ. */
  defaultOnlyDifferences?: boolean;
  /** Called when people show or hide what is the same. */
  onOnlyDifferencesChange?: (only: boolean) => void;
  /** Adds a button to each column that takes it out. The last two stay. */
  onRemove?: (item: Item) => void;
  /** Adds an empty column at the end while there is room, to choose another record. */
  onAdd?: () => void;
  /** @default "Add Another" */
  addLabel?: string;
  /** @default 5 */
  max?: number;
  /** Scrolls the facts inside the table and keeps the names in view. */
  maxHeight?: number | string;
  className?: string;
}

/** Which items hold the best value. Nobody wins when everyone has it. */
function bestOf<Item>(fact: ComparisonFact<Item>, items: readonly Item[]): ReadonlySet<number> {
  const none = new Set<number>();
  if (!fact.better) return none;
  const values = items.map((item) => {
    const value = cellValue(fact, item);
    if (isEmpty(value)) return null;
    return isNumeric(fact) || typeof value === "boolean" ? Number(value) : String(value);
  });
  const filled = values.filter((value) => value !== null);
  if (filled.length < 2) return none;
  const best = filled.reduce((a, b) => ((fact.better === "higher" ? b > a : b < a) ? b : a));
  const winners = values.flatMap((value, i) => (value === best ? [i] : []));
  return winners.length === items.length ? none : new Set(winners);
}

/**
 * Two to five records side by side, such as plans, suppliers or candidates. Facts that differ are
 * marked, and a switch hides the rest, so people see at once what the choice is about.
 */
export function ComparisonTable<Item>({
  label,
  items,
  itemId,
  itemName,
  itemHeader,
  itemAction,
  facts,
  onlyDifferences,
  defaultOnlyDifferences = false,
  onOnlyDifferencesChange,
  onRemove,
  onAdd,
  addLabel,
  max = 5,
  maxHeight,
  className,
}: ComparisonTableProps<Item>): ReactElement {
  const words = useWords("comparisonTable", comparisonTableWords);
  const settings = useFormat();
  const [own, setOwn] = useState(defaultOnlyDifferences);
  const only = onlyDifferences ?? own;
  const head = useRef<HTMLTableRowElement>(null);
  const countId = useId();

  const rows = facts.map((fact) => {
    const texts = items.map((item) => textOf(fact, item, settings));
    return {
      fact,
      differs: texts.some((text) => text !== texts[0]),
      best: bestOf(fact, items),
    };
  });
  const different = rows.filter((row) => row.differs).length;
  const shown = only ? rows.filter((row) => row.differs) : rows;
  const sections: { name: string | undefined; rows: typeof rows }[] = [];
  for (const row of shown) {
    const last = sections.at(-1);
    if (last && last.name === row.fact.headerGroup) last.rows.push(row);
    else sections.push({ name: row.fact.headerGroup, rows: [row] });
  }

  const adds = onAdd !== undefined && items.length < max;
  const columns = items.length + (adds ? 1 : 0);
  const remove = (item: Item, at: number) => {
    onRemove?.(item);
    announce(words.wasRemoved(itemName(item), items.length - 1));
    // The button people pressed goes with its column, so focus moves to the next one.
    requestAnimationFrame(() => {
      const names = head.current?.querySelectorAll<HTMLElement>("th[data-item]") ?? [];
      const next = names[Math.min(at, names.length - 1)];
      (next?.querySelector<HTMLElement>("button:not(:disabled)") ?? next)?.focus();
    });
  };

  const labelCell =
    "sticky start-0 z-1 w-52 border-e border-table-divider bg-table-background px-4 text-start font-normal @max-[600px]:hidden";
  const cell = "border-b border-table-divider px-4 py-2.5 align-top @max-[600px]:px-3";

  return (
    <section
      aria-label={label}
      className={cn(
        "@container min-w-0 rounded-table border border-table-border bg-table-background type-body-compact-01 text-table-text",
        className,
      )}
    >
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-table-border px-4 py-2">
        <Switch
          size="sm"
          label={words.onlyDifferences}
          checked={only}
          disabled={different === rows.length && !only}
          onCheckedChange={(next) => {
            setOwn(next);
            onOnlyDifferencesChange?.(next);
          }}
          aria-describedby={countId}
        />
        <span id={countId} className="type-label-01 text-table-text-muted tabular-nums">
          {different === 0 ? words.allSame : words.different(different, rows.length)}
        </span>
      </div>
      <section
        // Something that scrolls must be reachable by keyboard.
        aria-label={words.scrollable(label)}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: see above
        tabIndex={0}
        style={{ maxHeight }}
        className="relative overflow-auto overscroll-x-contain rounded-b-[inherit] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      >
        <table
          style={{ "--columns": columns } as CSSProperties}
          className="w-full min-w-[calc(13rem+var(--columns)*11rem)] table-fixed border-separate border-spacing-0 @max-[600px]:min-w-[calc(var(--columns)*11rem)]"
        >
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr ref={head}>
              <td
                className={cn(
                  labelCell,
                  "top-0 z-3 border-b border-b-table-border align-bottom type-label-01 text-table-text-muted",
                )}
              />
              {items.map((item, i) => (
                <th
                  key={itemId(item)}
                  scope="col"
                  data-item={itemId(item)}
                  tabIndex={-1}
                  className="sticky top-0 z-2 border-b border-table-border bg-table-background px-4 py-3 text-start align-top @max-[600px]:px-3 font-normal outline-none"
                >
                  <span className="flex min-h-7 items-start justify-between gap-2">
                    <span className="min-w-0 pt-0.5 type-heading-compact-01 text-table-header-text-active">
                      {itemName(item)}
                    </span>
                    {onRemove && (
                      <IconButton
                        icon={X}
                        label={words.remove(itemName(item))}
                        size="sm"
                        variant="ghost"
                        disabled={items.length <= 2}
                        onClick={() => remove(item, i)}
                        className="-me-2 shrink-0"
                      />
                    )}
                  </span>
                  {itemHeader && <span className="mt-1 block">{itemHeader(item)}</span>}
                </th>
              ))}
              {adds && (
                <td className="sticky top-0 z-2 border-b border-table-border bg-table-background p-2">
                  <button
                    type="button"
                    onClick={onAdd}
                    className="flex min-h-14 w-full cursor-pointer items-center justify-center gap-1.5 rounded-control border border-dashed border-filter-border px-2 type-body-compact-01 text-table-link outline-none hover:bg-table-row-background-hover focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <Icon icon={Plus} size="sm" />
                    {addLabel ?? words.add}
                  </button>
                </td>
              )}
            </tr>
          </thead>
          {sections.map((section) => (
            <tbody key={section.name ?? section.rows[0]?.fact.id}>
              {section.name && (
                <tr>
                  <th
                    colSpan={columns + 1}
                    scope="rowgroup"
                    className="border-b border-table-divider bg-table-group-background p-0 text-start font-semibold"
                  >
                    <span className="sticky start-0 inline-block px-4 py-2 @max-[600px]:px-3">
                      {section.name}
                    </span>
                  </th>
                </tr>
              )}
              {section.rows.map(({ fact, differs, best }) => {
                const name = (
                  <>
                    {fact.header}
                    {differs && !only && <span className="sr-only"> {words.differs}</span>}
                    {fact.help && (
                      <InfoTip label={words.about(fact.header)} className="ms-1 align-middle">
                        {fact.help}
                      </InfoTip>
                    )}
                  </>
                );
                const marked = differs && !only;
                return (
                  <Fragment key={fact.id}>
                    {/* On a narrow screen the fact goes above its values, to leave them room. */}
                    <tr className="hidden @max-[600px]:table-row">
                      <th
                        colSpan={items.length}
                        scope="row"
                        className={cn(
                          "px-3 pt-2.5 text-start type-label-01 font-normal text-table-text-muted",
                          marked && "bg-compare-different-background",
                        )}
                      >
                        <span className="sticky start-3 inline-block">{name}</span>
                      </th>
                      {adds && <td />}
                    </tr>
                    <tr className="group/fact">
                      <th
                        scope="row"
                        className={cn(cell, labelCell, "relative text-table-text-muted")}
                      >
                        {marked && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-2 start-0 w-0.75 rounded-full bg-compare-different-marker"
                          />
                        )}
                        {name}
                      </th>
                      {items.map((item, i) => (
                        <td
                          key={itemId(item)}
                          className={cn(
                            cell,
                            "@max-[600px]:pt-1",
                            marked && "bg-compare-different-background",
                          )}
                        >
                          <span
                            className={cn(
                              "flex min-w-0 items-start gap-1.5",
                              best.has(i) && "font-semibold text-compare-best-text",
                            )}
                          >
                            <DataCell column={{ ...fact, align: "start" }} row={item} wrap />
                            {best.has(i) && (
                              <>
                                <Icon
                                  icon={SealCheck}
                                  size="sm"
                                  weight="fill"
                                  className="mt-0.5 shrink-0 text-compare-best-icon"
                                />
                                <span className="sr-only">{words.best}</span>
                              </>
                            )}
                          </span>
                        </td>
                      ))}
                      {adds && <td aria-hidden="true" className={cell} />}
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          ))}
          {shown.length === 0 && (
            <tbody>
              <tr>
                <td colSpan={columns + 1} className="px-4 py-8 text-table-text-muted">
                  {words.nothingDiffers}
                </td>
              </tr>
            </tbody>
          )}
          {itemAction && (
            <tfoot>
              <tr>
                <td className={labelCell} />
                {items.map((item) => (
                  <td key={itemId(item)} className="px-4 py-3 align-top @max-[600px]:px-3">
                    {itemAction(item)}
                  </td>
                ))}
                {adds && <td />}
              </tr>
            </tfoot>
          )}
        </table>
      </section>
    </section>
  );
}
