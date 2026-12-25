import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import type { ReactElement } from "react";
import { cn } from "../lib/cn";

export interface MenubarProps extends Omit<BaseMenubar.Props, "className"> {
  className?: string;
}

/**
 * A row of menus such as File, Edit and View, for editor-like apps (report builders, route
 * planners). Put a Menu with a MenubarTrigger and a MenuContent inside for each. Once one menu
 * is open, hovering or arrowing to the next opens it.
 */
export function Menubar({ className, ...rest }: MenubarProps): ReactElement {
  return (
    <BaseMenubar
      {...rest}
      className={cn(
        "flex items-center gap-0.5 rounded-control border border-menu-border bg-layer-01 p-0.5",
        className,
      )}
    />
  );
}

export interface MenubarTriggerProps extends Omit<BaseMenu.Trigger.Props, "className"> {
  className?: string;
}

/** A menu's name in the menubar, such as File. */
export function MenubarTrigger({ className, ...rest }: MenubarTriggerProps): ReactElement {
  return (
    <BaseMenu.Trigger
      {...rest}
      className={cn(
        "inline-flex h-control-sm cursor-pointer select-none items-center rounded-control px-2.5",
        "type-body-compact-01 text-menu-item-text outline-none",
        "hover:bg-menu-item-background-hover data-[popup-open]:bg-menu-item-background-hover",
        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
        "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
        className,
      )}
    />
  );
}
