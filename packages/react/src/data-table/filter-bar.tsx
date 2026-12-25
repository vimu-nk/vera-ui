import { BracketsRound, FunnelSimple, Plus, X } from "@phosphor-icons/react";
import {
  Fragment,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { announce } from "../live-announcer/live-announcer";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { Select } from "../select/select";
import { SelectList } from "../select-panel/select-list";
import { type AnyTable, useTableContext } from "./context";
import { fullHeader } from "./export";
import { FilterEditor } from "./filter-editor";
import { blankFilter, describeFilter, filterKind, isComplete, isFilterable } from "./filters";
import type { DataTableColumn, TableFilter, TableFilterGroup } from "./types";

export interface FilterBarProps {
  /** Filters people always see, even when empty, by column id: `["status", "customer"]`. */
  pinned?: readonly string[];
  /** Lets people build groups, such as "(Overdue or more than 250,000)". @default true */
  groups?: boolean;
  /** Anything after the filters. */
  children?: ReactNode;
  table?: AnyTable;
  className?: string;
}

/**
 * Each filter as a small sentence, "Status is Overdue", that opens to change it. Results follow
 * at once, and a filter that is only half filled in hides nothing.
 */
export function FilterBar({
  pinned = [],
  groups = true,
  children,
  table: given,
  className,
}: FilterBarProps): ReactElement {
  const table = useTableContext(given, "FilterBar");
  const { filters, filterGroups, match } = table.view;
  const { editing, setEditing, setCanFilter } = table;
  const [adding, setAdding] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const newId = useId();
  const made = useRef(0);
  // A new group stays here until it holds a filter.
  const [fresh, setFresh] = useState<string | null>(null);
  // The group whose list of columns is open: a new one starts there.
  const [picking, setPicking] = useState<string | null>(null);

  useEffect(() => {
    setCanFilter(true);
    return () => setCanFilter(false);
  }, [setCanFilter]);

  const blank = (id: string): TableFilter => {
    const column = table.column(id);
    return column ? blankFilter(column) : { column: id, operator: "contains", value: null };
  };
  // A filter opened from a column's menu may not have a chip yet.
  const shown = [...new Set([...pinned, ...filters.map((each) => each.column)])];
  if (editing && !shown.includes(editing)) shown.push(editing);

  const remove = (id: string) => {
    table.removeFilter(id);
    if (!pinned.includes(id)) addButton.current?.focus();
    announce(`${table.column(id)?.header} filter removed.`);
  };
  const left = table.fields.filter((column) => isFilterable(column) && !shown.includes(column.id));
  const complete =
    filters.filter(isComplete).length +
    filterGroups.filter((group) => group.filters.some(isComplete)).length;
  const groupsShown: TableFilterGroup[] = [...filterGroups];
  if (fresh !== null && !filterGroups.some((group) => group.id === fresh))
    groupsShown.push({ id: fresh, match: "any", filters: [] });
  const addGroup = () => {
    let id = "";
    do id = `${newId}${++made.current}`;
    while (filterGroups.some((group) => group.id === id));
    setFresh(id);
    setPicking(id);
  };

  return (
    <fieldset
      aria-label="Filters"
      className={cn("m-0 flex min-w-0 flex-wrap items-center gap-2 border-0 p-0", className)}
    >
      {shown.map((id) => (
        <FilterChip
          key={id}
          table={table}
          filter={filters.find((each) => each.column === id) ?? blank(id)}
          active={filters.some((each) => each.column === id)}
          open={editing === id}
          onOpenChange={(open) => {
            setEditing(open ? id : null);
            const filter = filters.find((each) => each.column === id);
            if (!open && filter && !isComplete(filter)) table.removeFilter(id);
          }}
          onRemove={() => remove(id)}
        />
      ))}
      {groupsShown.map((group) => (
        <GroupChip
          key={group.id}
          table={table}
          group={group}
          picking={picking === group.id}
          onPicking={(open) => setPicking(open ? group.id : null)}
          onRemove={() => {
            setFresh(null);
            table.removeFilterGroup(group.id);
            addButton.current?.focus();
            announce("Filter group removed.");
          }}
        />
      ))}
      {(left.length > 0 || groups) && (
        <ColumnPicker
          columns={left}
          open={adding}
          onOpenChange={setAdding}
          onPick={setEditing}
          onGroup={groups ? addGroup : undefined}
          trigger={
            <Button
              ref={addButton}
              variant="ghost"
              size="sm"
              startIcon={<Icon icon={FunnelSimple} />}
            >
              Add Filter
            </Button>
          }
        />
      )}
      {complete > 1 && (
        <Select
          size="sm"
          aria-label="Rows Must Match"
          items={[
            { value: "all", label: "Match All" },
            { value: "any", label: "Match Any" },
          ]}
          value={match}
          onValueChange={(next) => table.setView({ match: next === "any" ? "any" : "all" })}
          className="w-30"
        />
      )}
      {complete > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            table.setView({ filters: [], filterGroups: [] });
            addButton.current?.focus();
            announce("Filters cleared.");
          }}
        >
          Clear
        </Button>
      )}
      {children}
    </fieldset>
  );
}

/** A button that lists the columns to filter by. */
function ColumnPicker({
  columns,
  open,
  onOpenChange,
  onPick,
  onDismiss,
  onGroup,
  trigger,
}: {
  // biome-ignore lint/suspicious/noExplicitAny: see AnyTable
  columns: readonly DataTableColumn<any>[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (id: string) => void;
  /** When people close it without choosing. */
  onDismiss?: () => void;
  onGroup?: () => void;
  trigger: ReactElement;
}): ReactElement {
  const list = useRef<HTMLDivElement>(null);
  // Runs once this panel has gone, so the next one does not fight it over focus.
  const after = useRef<(() => void) | null>(null);
  const next = (run: () => void) => {
    after.current = run;
    onOpenChange(false);
  };
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) onDismiss?.();
      }}
      onOpenChangeComplete={(now) => {
        if (now) return;
        const run = after.current;
        after.current = null;
        run?.();
      }}
    >
      <PopoverTrigger render={trigger} />
      <PopoverContent
        width="auto"
        align="start"
        title="Filter By"
        className="max-w-80"
        initialFocus={() => list.current?.querySelector("input") ?? true}
      >
        <div ref={list} className="-mx-4 -mb-4">
          {columns.length > 0 && (
            <SelectList
              label="Columns"
              multiple={false}
              items={columns.map((column) => ({ value: column.id, label: fullHeader(column) }))}
              value={[]}
              onValueChange={([id]) => id && next(() => onPick(id))}
            />
          )}
          {onGroup && (
            <div className="border-t border-table-divider p-2">
              <button
                type="button"
                onClick={() => next(onGroup)}
                className="flex w-full cursor-pointer items-start gap-2 rounded-control px-2 py-1.5 text-start outline-none hover:bg-menu-item-background-hover focus-visible:outline-2 focus-visible:outline-focus"
              >
                <Icon icon={BracketsRound} className="mt-0.5" />
                <span className="flex flex-col">
                  <span className="type-body-compact-01 font-medium">Group of Filters</span>
                  <span className="type-label-01 text-text-muted">
                    Rows that match one or another
                  </span>
                </span>
              </button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Filters that count as one, in a bracket: "Status is Overdue or Amount is more than 250,000". */
function GroupChip({
  table,
  group,
  picking,
  onPicking,
  onRemove,
}: {
  table: AnyTable;
  group: TableFilterGroup;
  picking: boolean;
  onPicking: (open: boolean) => void;
  onRemove: () => void;
}): ReactElement {
  const [open, setOpen] = useState<number | null>(null);
  const { filters, match } = group;
  const save = (next: readonly TableFilter[]) =>
    next.length > 0 ? table.setFilterGroup({ ...group, filters: next }) : onRemove();
  const word = match === "any" ? "or" : "and";
  const add = (id: string) => {
    const column = table.column(id);
    if (!column) return;
    table.setFilterGroup({ ...group, filters: [...filters, blankFilter(column)] });
    setOpen(filters.length);
  };
  return (
    <fieldset
      aria-label="Filter Group"
      className="m-0 flex min-w-0 max-w-full flex-wrap items-center gap-1 rounded-filter border border-filter-group-border bg-filter-group-background p-[3px]"
    >
      {filters.map((filter, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: one column can be in a group twice
        <Fragment key={i}>
          {i > 0 && (
            <button
              type="button"
              aria-label={`${word}. Change to ${word === "or" ? "and" : "or"}`}
              onClick={() => {
                table.setFilterGroup({ ...group, match: match === "any" ? "all" : "any" });
                announce(
                  match === "any"
                    ? "Rows must match every filter in the group."
                    : "Rows can match any filter in the group.",
                );
              }}
              className="h-6 cursor-pointer rounded-control px-1.5 type-label-01 font-medium text-filter-join underline decoration-dotted underline-offset-4 outline-none hover:bg-filter-background-hover focus-visible:outline-2 focus-visible:outline-focus max-md:h-8"
            >
              {word}
            </button>
          )}
          <FilterChip
            table={table}
            filter={filter}
            active
            open={open === i}
            onOpenChange={(next) => {
              setOpen(next ? i : null);
              if (!next && !isComplete(filter)) save(filters.filter((_, at) => at !== i));
            }}
            onChange={(next) => save(filters.map((each, at) => (at === i ? next : each)))}
            onRemove={() => save(filters.filter((_, at) => at !== i))}
          />
        </Fragment>
      ))}
      {filters.length === 0 && (
        <span className="px-1.5 type-label-01 text-filter-label">New group</span>
      )}
      <span className="flex shrink-0 items-center">
        <ColumnPicker
          columns={table.fields.filter(isFilterable)}
          open={picking}
          onOpenChange={onPicking}
          onPick={add}
          onDismiss={() => filters.length === 0 && onRemove()}
          trigger={<IconButton icon={Plus} label="Add to Group" size="sm" variant="ghost" />}
        />
        <IconButton
          icon={X}
          label="Remove Filter Group"
          size="sm"
          variant="ghost"
          onClick={onRemove}
        />
      </span>
    </fieldset>
  );
}

function FilterChip({
  table,
  filter,
  active,
  open,
  onOpenChange,
  onChange,
  onRemove,
}: {
  table: AnyTable;
  filter: TableFilter;
  active: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where the answer goes, for a filter inside a group. */
  onChange?: (filter: TableFilter) => void;
  onRemove: () => void;
}): ReactElement | null {
  const panel = useRef<HTMLDivElement>(null);
  const column = table.column(filter.column);
  if (!column) return null;
  const on = active && isComplete(filter);
  const [, operator, value] = describeFilter(column, filter, table.settings);
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <span
        className={cn(
          "inline-flex h-control-sm max-w-full items-stretch rounded-filter border border-filter-border bg-filter-background type-body-compact-01 max-md:h-control-md",
          "transition-colors duration-fast-02 has-data-[popup-open]:border-filter-border-open has-data-[popup-open]:bg-filter-background-open",
          !on && "border-dashed",
        )}
      >
        <PopoverTrigger
          className={cn(
            "flex min-w-0 cursor-pointer items-center gap-1 rounded-[inherit] px-2 text-filter-label hover:bg-filter-background-hover",
            "outline-none focus-visible:outline-2 focus-visible:outline-focus",
          )}
        >
          {!on && <span className="sr-only">Filter by </span>}
          <span className="shrink-0">{column.header}</span>
          {on && (
            <>
              {operator && <span className="shrink-0">{operator}</span>}
              {value && (
                <span className="min-w-0 truncate font-medium text-filter-value">{value}</span>
              )}
            </>
          )}
        </PopoverTrigger>
        {on && (
          <button
            type="button"
            aria-label={`Remove ${column.header} Filter`}
            onClick={onRemove}
            className="flex w-6 shrink-0 cursor-pointer items-center justify-center rounded-[inherit] text-filter-icon outline-none hover:bg-filter-background-hover focus-visible:outline-2 focus-visible:outline-focus max-md:w-8"
          >
            <Icon icon={X} size={12} weight="bold" />
          </button>
        )}
      </span>
      <PopoverContent
        width={filterKind(column) === "choice" ? "auto" : "md"}
        align="start"
        title={column.header}
        className="max-w-80"
        initialFocus={() =>
          panel.current?.querySelector<HTMLElement>(
            "input[role=combobox], input:not([type=radio]):not([type=hidden])",
          ) ?? true
        }
      >
        <div ref={panel}>
          <FilterEditor table={table} filter={filter} onChange={onChange} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
