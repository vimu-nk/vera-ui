import { ArrowsInLineVertical, ArrowsOutLineVertical, Stack, X } from "@phosphor-icons/react";
import { type ReactElement, useEffect } from "react";
import { Icon } from "../icon/icon";
import { announce } from "../live-announcer/live-announcer";
import {
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSubmenu,
  MenuSubmenuContent,
  MenuSubmenuTrigger,
} from "../menu/menu";
import { MenuButton, type MenuButtonProps } from "../menu-button/menu-button";
import { type AnyTable, useTableContext } from "./context";
import { isGroupable } from "./lines";

export interface GroupByProps extends Pick<MenuButtonProps, "variant" | "size" | "align"> {
  /** Which columns to offer, by id. @default every column that can group */
  columns?: readonly string[];
  table?: AnyTable;
}

/**
 * Groups rows by a column, and once more inside each group: "By Status, then Owner". Goes in the
 * toolbar and always says how the rows are grouped now.
 */
export function GroupBy({
  columns: only,
  table: given,
  variant = "ghost",
  size,
  align = "end",
}: GroupByProps): ReactElement {
  const table = useTableContext(given, "GroupBy");
  const { setCanGroup, setGroupBy, column: find } = table;
  const { groupBy } = table.view;
  const [first, second] = groupBy;
  useEffect(() => {
    setCanGroup(true);
    return () => setCanGroup(false);
  }, [setCanGroup]);
  const offered = table.columns.filter((column) =>
    only
      ? only.includes(column.id)
      : isGroupable(column) && (column !== table.titleColumn || column.groupable !== undefined),
  );
  const nameOf = (id: string | undefined) => (id ? (find(id)?.header ?? "") : "");
  const names = groupBy.map(nameOf).filter(Boolean).join(", then ");
  const choose = (ids: (string | undefined)[]) => {
    const next = ids.filter((id): id is string => Boolean(id));
    setGroupBy(next);
    announce(next.length > 0 ? `Grouped by ${next.map(nameOf).join(", then ")}.` : "Not grouped.");
  };
  return (
    <MenuButton
      label={names ? `By ${names}` : "Group"}
      variant={variant}
      size={size}
      align={align}
      startIcon={<Icon icon={Stack} />}
    >
      <MenuGroup>
        <MenuGroupLabel>Group By</MenuGroupLabel>
        <MenuRadioGroup
          value={first ?? ""}
          onValueChange={(id: string) => choose([id, second === id ? undefined : second])}
        >
          {offered.map((column) => (
            <MenuRadioItem key={column.id} value={column.id}>
              {column.header}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuGroup>
      {first && (
        <>
          <MenuSeparator />
          {offered.length > 1 && (
            <MenuSubmenu>
              <MenuSubmenuTrigger icon={<Icon icon={Stack} />}>
                {second ? `Then by ${nameOf(second)}` : "Then by"}
              </MenuSubmenuTrigger>
              <MenuSubmenuContent>
                <MenuRadioGroup
                  value={second ?? ""}
                  onValueChange={(id: string) => choose([first, id])}
                >
                  <MenuRadioItem value="">Nothing Else</MenuRadioItem>
                  {offered
                    .filter((column) => column.id !== first)
                    .map((column) => (
                      <MenuRadioItem key={column.id} value={column.id}>
                        {column.header}
                      </MenuRadioItem>
                    ))}
                </MenuRadioGroup>
              </MenuSubmenuContent>
            </MenuSubmenu>
          )}
          <MenuItem
            icon={<Icon icon={ArrowsOutLineVertical} />}
            onClick={() => table.openAllGroups(true)}
          >
            Open All Groups
          </MenuItem>
          <MenuItem
            icon={<Icon icon={ArrowsInLineVertical} />}
            onClick={() => table.openAllGroups(false)}
          >
            Close All Groups
          </MenuItem>
          <MenuItem icon={<Icon icon={X} />} onClick={() => choose([])}>
            Stop Grouping
          </MenuItem>
        </>
      )}
    </MenuButton>
  );
}
