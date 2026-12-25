import {
  ArrowDown,
  ArrowLineDown,
  ArrowLineUp,
  ArrowUp,
  DotsSixVertical,
} from "@phosphor-icons/react";
import {
  type ReactElement,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useRef,
  useState,
} from "react";
import { Icon } from "../icon/icon";
import { Menu, MenuContent, MenuItem } from "../menu/menu";
import { cn } from "./cn";
import { hint } from "./hint";

/**
 * The handle people drag something by. A press without a drag opens a menu with every way to
 * move it, so nobody needs a mouse.
 */
export function MoveHandle({
  name,
  at,
  last,
  onMove,
  onDragStart,
  justDragged,
  children,
  className,
}: {
  /** What moves: "Line 2". */
  name: string;
  at: number;
  last: number;
  onMove: (to: number) => void;
  onDragStart: (event: ReactPointerEvent) => void;
  justDragged: () => boolean;
  /** Shown until people point at it or reach it with the keyboard. */
  children?: ReactNode;
  className?: string;
}): ReactElement {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const item = (label: string, icon: typeof ArrowUp, to: number, stay: boolean) => (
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
    <>
      <button
        ref={button}
        type="button"
        aria-label={`Move ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={last < 1}
        {...hint("Drag, or Press to Move")}
        onPointerDown={onDragStart}
        onClick={() => {
          if (!justDragged()) setOpen(true);
        }}
        className={cn(
          "group/handle relative inline-flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded-control type-body-compact-01 tabular-nums text-inherit",
          "outline-none transition-colors duration-fast-02 hover:bg-button-ghost-background-hover focus-visible:outline-2 focus-visible:outline-focus active:cursor-grabbing",
          "disabled:pointer-events-none disabled:cursor-default pointer-coarse:size-8",
          className,
        )}
      >
        {children && (
          <span className="transition-opacity duration-fast-02 group-focus-visible/handle:opacity-0 group-hover/move:group-enabled/handle:opacity-0 pointer-coarse:hidden">
            {children}
          </span>
        )}
        <Icon
          icon={DotsSixVertical}
          size="sm"
          weight="bold"
          className={cn(
            children &&
              "absolute opacity-0 transition-opacity duration-fast-02 group-focus-visible/handle:opacity-100 group-hover/move:group-enabled/handle:opacity-100 pointer-coarse:static pointer-coarse:opacity-100",
          )}
        />
      </button>
      {open && (
        <Menu open onOpenChange={(next) => !next && setOpen(false)}>
          <MenuContent
            anchor={button}
            align="start"
            aria-label={`Move ${name}`}
            finalFocus={() => button.current}
          >
            {item("Move Up", ArrowUp, at - 1, true)}
            {item("Move Down", ArrowDown, at + 1, true)}
            {item("Move to Top", ArrowLineUp, 0, false)}
            {item("Move to Bottom", ArrowLineDown, last, false)}
          </MenuContent>
        </Menu>
      )}
    </>
  );
}
