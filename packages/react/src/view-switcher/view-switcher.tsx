import { type ReactElement, type ReactNode, useState } from "react";
import { Button } from "../button/button";
import type { DataTableState } from "../data-table/use-data-table";
import { EmptyState } from "../empty-state/empty-state";
import type { IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useStored } from "../lib/stored";
import { useWidth } from "../lib/use-width";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { viewSwitcherWords } from "./words";

export interface ViewOption {
  id: string;
  /** In Title Case: "Board". */
  label: string;
  icon?: IconComponent;
}

export interface ViewSwitcherProps {
  /** What people can choose from. */
  views: readonly ViewOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Remembers the choice on this device under this name. */
  storageKey?: string;
  /** Only the icons, for a tight toolbar. */
  iconOnly?: boolean;
  /** @default "View" */
  "aria-label"?: string;
  className?: string;
}

/** Keeps the chosen view, also in local storage. A view that is gone falls back to the first. */
export function useView(
  views: readonly ViewOption[],
  { value, defaultValue, onValueChange, storageKey }: Omit<ViewSwitcherProps, "views">,
): [string, (id: string) => void] {
  const [inner, setInner] = useStored<string>(storageKey, defaultValue ?? views[0]?.id ?? "");
  const wanted = value ?? inner;
  const view = views.some((each) => each.id === wanted) ? wanted : (views[0]?.id ?? "");
  return [
    view,
    (id) => {
      if (value === undefined) setInner(id);
      onValueChange?.(id);
    },
  ];
}

/** The same things as a table, a board, a calendar or a schedule, one press apart. */
export function ViewSwitcher({
  views,
  iconOnly,
  className,
  "aria-label": label,
  ...rest
}: ViewSwitcherProps): ReactElement {
  const words = useWords("viewSwitcher", viewSwitcherWords);
  const [view, setView] = useView(views, rest);
  return (
    <SegmentedControl
      aria-label={label ?? words.label}
      iconOnly={iconOnly}
      className={className}
      options={views.map((each) => ({ value: each.id, label: each.label, icon: each.icon }))}
      value={view}
      onValueChange={setView}
    />
  );
}

export interface DataViewProps<Row> {
  /** What is left after the search and the filters. */
  rows: readonly Row[];
  /** The row people looked at last. It stays chosen when the view changes. */
  chosen: string | null;
  onChoose: (id: string | null) => void;
}

export interface DataViewOption<Row> extends ViewOption {
  render: (props: DataViewProps<Row>) => ReactNode;
  /** The view says by itself that nothing matches, as the Data Table does. */
  ownEmpty?: boolean;
}

export interface DataViewsProps<Row extends object>
  extends Omit<ViewSwitcherProps, "views" | "className"> {
  /** What `useDataTable` returns. Its search and filters work for every view. */
  table: DataTableState<Row>;
  /** The views, each with a `render` that draws the rows. */
  views: readonly DataViewOption<Row>[];
  /** Stays in place above every view, usually a Table Toolbar that is given the same table. */
  toolbar?: ReactNode;
  /** What the rows are, for one and for more. @default ["row", "rows"] */
  noun?: readonly [string, string];
  /** The row that is chosen, when your app keeps it. */
  chosen?: string | null;
  /** Called with the row people chose, or null. */
  onChoose?: (id: string | null) => void;
  className?: string;
}

/**
 * One set of rows with several views. The search, the filters and the chosen row stay the same
 * while people go from the table to the board to the calendar, because all of them read the same
 * table state.
 */
export function DataViews<Row extends object>({
  table,
  views,
  toolbar,
  noun: given,
  chosen: givenChosen,
  onChoose,
  iconOnly,
  className,
  "aria-label": label,
  ...rest
}: DataViewsProps<Row>): ReactElement {
  const words = useWords("viewSwitcher", viewSwitcherWords);
  const noun = given ?? words.noun;
  const [view, setView] = useView(views, rest);
  const [frame, width] = useWidth<HTMLDivElement>();
  const [inner, setInner] = useState<string | null>(null);
  const chosen = givenChosen === undefined ? inner : givenChosen;
  const option = views.find((each) => each.id === view);
  const rows = table.matchedRows;
  return (
    <div ref={frame} className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        {toolbar && <div className="min-w-0 flex-1 basis-80">{toolbar}</div>}
        <SegmentedControl
          aria-label={label ?? words.label}
          iconOnly={iconOnly ?? (width > 0 && width < 560)}
          options={views.map((each) => ({ value: each.id, label: each.label, icon: each.icon }))}
          value={view}
          onValueChange={(id) => {
            setView(id);
            const name = views.find((each) => each.id === id)?.label;
            announce(words.shown(name ?? "", rows.length, noun[rows.length === 1 ? 0 : 1]));
          }}
        />
      </div>
      <div key={view} className="min-w-0 animate-enter reduced-motion:animate-none">
        {rows.length === 0 && !option?.ownEmpty ? (
          <EmptyState
            kind="no-results"
            size="sm"
            actions={
              <Button variant="secondary" onClick={table.clearFilters}>
                {words.clearFilters}
              </Button>
            }
          />
        ) : (
          option?.render({
            rows,
            chosen,
            onChoose: (id) => {
              if (givenChosen === undefined) setInner(id);
              onChoose?.(id);
            },
          })
        )}
      </div>
    </div>
  );
}
