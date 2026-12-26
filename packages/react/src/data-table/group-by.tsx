import { ArrowsInLineVertical, ArrowsOutLineVertical, Stack, X } from "@phosphor-icons/react";
import { type ReactElement, useEffect } from "react";
import { Icon } from "../icon/icon";
import { useWords } from "../lib/use-words";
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
import { groupByWords } from "./words";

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
  const words = useWords("groupBy", groupByWords);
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
  const names = groupBy.map(nameOf).filter(Boolean);
  const choose = (ids: (string | undefined)[]) => {
    const next = ids.filter((id): id is string => Boolean(id));
    setGroupBy(next);
    announce(next.length > 0 ? words.grouped(next.map(nameOf)) : words.notGrouped);
  };
  return (
    <MenuButton
      label={names.length > 0 ? words.by(names) : words.label}
      variant={variant}
      size={size}
      align={align}
      startIcon={<Icon icon={Stack} />}
    >
      <MenuGroup>
        <MenuGroupLabel>{words.title}</MenuGroupLabel>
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
                {second ? words.thenBy(nameOf(second)) : words.second}
              </MenuSubmenuTrigger>
              <MenuSubmenuContent>
                <MenuRadioGroup
                  value={second ?? ""}
                  onValueChange={(id: string) => choose([first, id])}
                >
                  <MenuRadioItem value="">{words.nothingElse}</MenuRadioItem>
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
            {words.openAll}
          </MenuItem>
          <MenuItem
            icon={<Icon icon={ArrowsInLineVertical} />}
            onClick={() => table.openAllGroups(false)}
          >
            {words.closeAll}
          </MenuItem>
          <MenuItem icon={<Icon icon={X} />} onClick={() => choose([])}>
            {words.stop}
          </MenuItem>
        </>
      )}
    </MenuButton>
  );
}
