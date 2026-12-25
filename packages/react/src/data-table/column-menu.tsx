import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowsHorizontal,
  ArrowUp,
  CaretDown,
  Eye,
  EyeSlash,
  Funnel,
  PushPin,
  PushPinSlash,
  Stack,
  X,
} from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { announce } from "../live-announcer/live-announcer";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
  MenuTrigger,
} from "../menu/menu";
import { type AnyTable, useTableContext } from "./context";
import { isFilterable, isSortable } from "./filters";
import { clampWidth } from "./layout";
import { isGroupable } from "./lines";
import { sortWords, typeOf } from "./values";

export interface ColumnMenuProps {
  /** The column's id. */
  column: string;
  /** The width on screen, for making it wider or narrower. */
  width: number;
  /** Fits the column to its longest value. */
  onFit: () => void;
  table?: AnyTable;
  className?: string;
}

/**
 * Everything people can do with one column, behind the small arrow in its header. Dragging a
 * header or its edge is quicker, but each of those has a menu item too, so the keyboard and
 * touch screens miss nothing.
 */
export function ColumnMenu({
  column: id,
  width,
  onFit,
  table: given,
  className,
}: ColumnMenuProps): ReactElement | null {
  const table = useTableContext(given, "ColumnMenu");
  const column = table.column(id);
  if (!column) return null;
  const { sort, pinned, widths } = table.view;
  const mine = sort.find((each) => each.id === id);
  const others = sort.some((each) => each.id !== id);
  const [up, down] = sortWords(typeOf(column), Boolean(column.options));
  const zone = table.zoneOf(id);
  const at = zone.indexOf(id);
  const pinnedTo = pinned.start.includes(id) ? "start" : pinned.end.includes(id) ? "end" : null;
  const isTitle = table.titleColumn?.id === id;
  const canGroup = table.canGroup && !isTitle && isGroupable(column);
  const hideable = column.hideable ?? !isTitle;

  const resize = (by: number) =>
    table.setView({ widths: { ...widths, [id]: clampWidth(column, width + by) } });
  const move = (by: -1 | 1) => {
    table.moveColumn(id, by);
    announce(`${column.header} is column ${at + by + 1} of ${zone.length}.`);
  };

  return (
    <Menu>
      <MenuTrigger
        aria-label={`${column.header} Column Options`}
        className={cn(
          "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-control text-table-icon",
          "opacity-0 transition-[opacity,background-color] duration-fast-02 group-hover/th:opacity-100 pointer-coarse:opacity-100",
          "hover:bg-table-header-background-hover focus-visible:opacity-100 data-[popup-open]:bg-table-header-background-hover data-[popup-open]:opacity-100",
          "outline-none focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-focus",
          className,
        )}
      >
        <Icon icon={CaretDown} size={12} weight="bold" />
      </MenuTrigger>
      <MenuContent align="start">
        {isSortable(column) && (
          <>
            <MenuItem icon={<Icon icon={ArrowUp} />} onClick={() => table.sortBy(id, "asc")}>
              {up}
            </MenuItem>
            <MenuItem icon={<Icon icon={ArrowDown} />} onClick={() => table.sortBy(id, "desc")}>
              {down}
            </MenuItem>
            {others && !mine && (
              <MenuItem
                icon={<Icon icon={ArrowUp} />}
                onClick={() => table.sortBy(id, "asc", true)}
              >
                Then by {column.header}
              </MenuItem>
            )}
            {mine && (
              <MenuItem icon={<Icon icon={X} />} onClick={() => table.sortBy(id, null, true)}>
                Stop Sorting
              </MenuItem>
            )}
            <MenuSeparator />
          </>
        )}
        {table.canFilter && isFilterable(column) && (
          <MenuItem icon={<Icon icon={Funnel} />} onClick={() => table.setEditing(id)}>
            Filter by {column.header}
          </MenuItem>
        )}
        {canGroup && (
          <MenuItem
            icon={<Icon icon={Stack} />}
            onClick={() => {
              table.setGroupBy([id]);
              announce(`Grouped by ${column.header}.`);
            }}
          >
            Group by {column.header}
          </MenuItem>
        )}
        {((table.canFilter && isFilterable(column)) || canGroup) && <MenuSeparator />}
        {pinnedTo ? (
          <MenuItem icon={<Icon icon={PushPinSlash} />} onClick={() => table.pinColumn(id, null)}>
            Unpin
          </MenuItem>
        ) : (
          <>
            <MenuItem icon={<Icon icon={PushPin} />} onClick={() => table.pinColumn(id, "start")}>
              Pin to Start
            </MenuItem>
            <MenuItem icon={<Icon icon={PushPin} />} onClick={() => table.pinColumn(id, "end")}>
              Pin to End
            </MenuItem>
          </>
        )}
        <MenuItem
          icon={<Icon icon={ArrowLeft} />}
          disabled={at <= 0}
          closeOnClick={false}
          onClick={() => move(-1)}
        >
          Move Left
        </MenuItem>
        <MenuItem
          icon={<Icon icon={ArrowRight} />}
          disabled={at >= zone.length - 1}
          closeOnClick={false}
          onClick={() => move(1)}
        >
          Move Right
        </MenuItem>
        <MenuSubmenu>
          <MenuSubmenuTrigger icon={<Icon icon={ArrowsHorizontal} />}>Width</MenuSubmenuTrigger>
          <MenuSubmenuContent>
            <MenuItem closeOnClick={false} onClick={() => resize(24)}>
              Wider
            </MenuItem>
            <MenuItem closeOnClick={false} onClick={() => resize(-24)}>
              Narrower
            </MenuItem>
            <MenuItem onClick={onFit}>Fit to Content</MenuItem>
            <MenuItem
              disabled={widths[id] === undefined}
              onClick={() => {
                const { [id]: _, ...rest } = widths;
                table.setView({ widths: rest });
              }}
            >
              Reset Width
            </MenuItem>
          </MenuSubmenuContent>
        </MenuSubmenu>
        {hideable && (
          <>
            <MenuSeparator />
            <MenuItem
              icon={<Icon icon={EyeSlash} />}
              onClick={() => {
                table.hideColumn(id, true);
                announce(`${column.header} is hidden. Show it again in Table Settings.`);
              }}
            >
              Hide Column
            </MenuItem>
          </>
        )}
        {table.view.hidden.length > 0 && (
          <MenuItem icon={<Icon icon={Eye} />} onClick={() => table.setView({ hidden: [] })}>
            Show All Columns
          </MenuItem>
        )}
      </MenuContent>
    </Menu>
  );
}
