import {
  ArrowDown,
  ArrowLineDown,
  ArrowLineUp,
  ArrowUp,
  SortAscending,
} from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { Menu, MenuContent, MenuItem } from "../menu/menu";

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
        aria-label="Move"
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
              Show in Saved Order
            </MenuItem>
          </>
        ) : (
          <>
            {item("Move Up", ArrowUp, at - 1, true)}
            {item("Move Down", ArrowDown, at + 1, true)}
            {item("Move to Top", ArrowLineUp, 0, false)}
            {item("Move to Bottom", ArrowLineDown, last, false)}
          </>
        )}
      </MenuContent>
    </Menu>
  );
}
