import {
  ArrowDown,
  ArrowUp,
  DotsSixVertical,
  PushPin,
  PushPinSlash,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import { type CSSProperties, type ReactElement, useRef } from "react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useReorder } from "../lib/reorder";
import { announce } from "../live-announcer/live-announcer";
import { MenuItem, MenuSeparator } from "../menu/menu";
import { OverflowMenu } from "../menu-button/menu-button";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Switch } from "../switch/switch";
import { Tooltip } from "../tooltip/tooltip";
import { type AnyTable, useTableContext } from "./context";
import { fullHeader } from "./export";
import type { TableDensity } from "./types";
import { viewChanges } from "./view";

export interface TableSettingsProps {
  /** @default "Table Settings" */
  label?: string;
  table?: AnyTable;
}

/**
 * How the table looks for this person: which columns, in what order, which stay pinned, how
 * tall the rows are. Everything takes effect at once, and Reset puts it all back.
 */
export function TableSettings({
  label = "Table Settings",
  table: given,
}: TableSettingsProps): ReactElement {
  const table = useTableContext(given, "TableSettings");
  const { view, columns, titleColumn } = table;
  const { pinned, order } = view;
  const list = useRef<HTMLUListElement>(null);

  const middle = order.filter((id) => !pinned.start.includes(id) && !pinned.end.includes(id));
  const groups = [
    { name: "Pinned to Start", side: "start" as const, ids: pinned.start },
    { name: "Columns", side: null, ids: middle },
    { name: "Pinned to End", side: "end" as const, ids: pinned.end },
  ].filter((group) => group.ids.length > 0);

  const place = (id: string, to: number) => {
    table.placeColumn(id, to);
    announce(`${table.column(id)?.header} is column ${to + 1} of ${table.zoneOf(id).length}.`);
  };
  const { dragging, start } = useReorder({
    axis: "y",
    container: list,
    ids: table.zoneOf,
    onMove: place,
  });
  const changed = Object.keys(viewChanges(view, table.initialView)).some(
    (key) =>
      !["search", "filters", "filterGroups", "match", "sort", "groupBy", "rules"].includes(key),
  );

  /** While one column is dragged, the others step aside to show where it would land. */
  const shift = (id: string): CSSProperties | undefined => {
    if (!dragging) return undefined;
    if (dragging.id === id) return { translate: `0 ${dragging.by}px` };
    const zone = table.zoneOf(dragging.id);
    const at = zone.indexOf(id);
    const { from, to } = dragging;
    if (at < 0) return undefined;
    const height = list.current?.querySelector("li[data-reorder]")?.clientHeight ?? 32;
    if (at > from && at <= to) return { translate: `0 ${-height}px` };
    if (at < from && at >= to) return { translate: `0 ${height}px` };
    return undefined;
  };

  return (
    <Popover>
      <Tooltip content={label}>
        <PopoverTrigger render={<Button variant="ghost" iconOnly aria-label={label} />}>
          <Icon icon={SlidersHorizontal} />
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent
        align="end"
        title={label}
        footer={
          <Button
            variant="ghost"
            size="sm"
            disabled={!changed}
            onClick={() => {
              const { search, filters, filterGroups, match, sort, groupBy, rules } = view;
              table.setView({
                ...table.initialView,
                search,
                filters,
                filterGroups,
                match,
                sort,
                groupBy,
                rules,
              });
              announce("Table settings are back to how they started.");
            }}
          >
            Reset
          </Button>
        }
      >
        <div className="flex flex-col gap-4 pt-2">
          {!table.cards && (
            <>
              <div className="flex flex-col gap-1.5">
                <span aria-hidden="true" className="type-label-01 text-popover-text">
                  Row Height
                </span>
                <SegmentedControl
                  size="sm"
                  fullWidth
                  aria-label="Row Height"
                  options={[
                    { value: "compact", label: "Compact" },
                    { value: "standard", label: "Standard" },
                    { value: "roomy", label: "Roomy" },
                  ]}
                  value={view.density}
                  onValueChange={(next) => table.setView({ density: next as TableDensity })}
                />
              </div>
              <Switch
                size="sm"
                label="Wrap Long Text"
                labelPosition="start"
                checked={view.wrap}
                onCheckedChange={(wrap) => table.setView({ wrap })}
              />
            </>
          )}
          <ul ref={list} aria-label="Columns" className="-mx-2 flex flex-col">
            {groups.map((group) => (
              <li key={group.name}>
                <span className="block px-2 pt-1 pb-1 type-label-01 text-popover-text">
                  {group.name}
                </span>
                <ul aria-label={group.name}>
                  {group.ids.map((id) => {
                    const column = table.column(id);
                    if (!column) return null;
                    const hidden = view.hidden.includes(id);
                    const zone = table.zoneOf(id);
                    const at = zone.indexOf(id);
                    const mine = dragging?.id === id;
                    const required = !(column.hideable ?? titleColumn?.id !== id);
                    return (
                      <li
                        key={id}
                        data-reorder={id}
                        style={shift(id)}
                        className={cn(
                          "flex h-control-md items-center gap-1 rounded-control bg-popover-background ps-0.5 pe-1 max-md:h-control-lg",
                          mine && "relative z-1 shadow-dragged",
                          dragging &&
                            !mine &&
                            "transition-[translate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          onPointerDown={hidden ? undefined : (event) => start(event, id)}
                          className={cn(
                            "flex h-full w-5 shrink-0 touch-none items-center justify-center text-table-icon",
                            hidden ? "opacity-30" : "cursor-grab active:cursor-grabbing",
                          )}
                        >
                          <Icon icon={DotsSixVertical} size="sm" weight="bold" />
                        </span>
                        <Checkbox
                          label={fullHeader(column)}
                          checked={!hidden}
                          disabled={required}
                          onCheckedChange={(on) => table.hideColumn(id, !on)}
                          className="min-w-0 flex-1"
                        />
                        <OverflowMenu label={`Move ${fullHeader(column)}`} size="sm" align="end">
                          <MenuItem
                            icon={<Icon icon={ArrowUp} />}
                            disabled={hidden || at <= 0}
                            closeOnClick={false}
                            onClick={() => place(id, at - 1)}
                          >
                            Move Up
                          </MenuItem>
                          <MenuItem
                            icon={<Icon icon={ArrowDown} />}
                            disabled={hidden || at >= zone.length - 1}
                            closeOnClick={false}
                            onClick={() => place(id, at + 1)}
                          >
                            Move Down
                          </MenuItem>
                          <MenuSeparator />
                          {group.side !== "start" && (
                            <MenuItem
                              icon={<Icon icon={PushPin} />}
                              onClick={() => table.pinColumn(id, "start")}
                            >
                              Pin to Start
                            </MenuItem>
                          )}
                          {group.side !== "end" && (
                            <MenuItem
                              icon={<Icon icon={PushPin} />}
                              onClick={() => table.pinColumn(id, "end")}
                            >
                              Pin to End
                            </MenuItem>
                          )}
                          {group.side && (
                            <MenuItem
                              icon={<Icon icon={PushPinSlash} />}
                              onClick={() => table.pinColumn(id, null)}
                            >
                              Unpin
                            </MenuItem>
                          )}
                        </OverflowMenu>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
          <span className="sr-only">
            {columns.length - view.hidden.length} of {columns.length} columns are shown.
          </span>
        </div>
      </PopoverContent>
    </Popover>
  );
}
