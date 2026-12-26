import {
  ArrowDown,
  ArrowLineDown,
  ArrowLineUp,
  ArrowUp,
  SortAscending,
} from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { useWords } from "../lib/use-words";
import { Menu, MenuContent, MenuItem } from "../menu/menu";
import { dataTableWords } from "./words";

export interface MoveTarget {
  id: string;
  handle: HTMLElement;
}

/** The handle's menu: every way to move a row without dragging it. */
export function MoveMenu({
  target,
  open,
  at,
  last,
  stuck,
  onUnstick,
  onMove,
  onClose,
}: {
  target: MoveTarget | null;
  open: boolean;
  /** The row's place now, and the last place there is. */
  at: number;
  last: number;
  /** Why rows cannot be moved right now. */
  stuck: string | null;
  onUnstick: () => void;
  onMove: (to: number) => void;
  onClose: () => void;
}): ReactElement | null {
  const words = useWords("dataTable", dataTableWords);
  if (!target) return null;
  const item = (
    label: string,
    icon: Parameters<typeof Icon>[0]["icon"],
    to: number,
    stay: boolean,
  ) => (
    <MenuItem
      icon={<Icon icon={icon} />}
      disabled={to < 0 || to > last || to === at}
      closeOnClick={!stay}
      onClick={() => onMove(to)}
    >
      {label}
    </MenuItem>
  );
  return (
    <Menu open={open} onOpenChange={(next) => !next && onClose()}>
      <MenuContent
        anchor={target.handle}
        aria-label={words.move}
        finalFocus={() =>
          // The handle may have been drawn again somewhere else.
          document.querySelector<HTMLElement>(
            `[data-row="${CSS.escape(target.id)}"] button[data-move]`,
          )
        }
      >
        {stuck ? (
          <>
            <p className="max-w-56 px-2 pt-1.5 pb-2 type-helper-01 text-menu-group-label">
              {stuck}
            </p>
            <MenuItem icon={<Icon icon={SortAscending} />} onClick={onUnstick}>
              {words.showSavedOrder}
            </MenuItem>
          </>
        ) : (
          <>
            {item(words.moveUp, ArrowUp, at - 1, true)}
            {item(words.moveDown, ArrowDown, at + 1, true)}
            {item(words.moveToTop, ArrowLineUp, 0, false)}
            {item(words.moveToBottom, ArrowLineDown, last, false)}
          </>
        )}
      </MenuContent>
    </Menu>
  );
}
