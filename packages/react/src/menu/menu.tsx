import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { CaretRight, Check } from "@phosphor-icons/react";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { Kbd } from "../kbd/kbd";
import { cn, tv } from "../lib/cn";
import {
  layer,
  phoneSheetPopup,
  phoneSheetPositioner,
  phoneSheetScrim,
  sheetHandle,
} from "../lib/overlay";
import { popupMotion } from "../tooltip/tooltip";

/** Holds a menu's open state. Put a MenuTrigger and a MenuContent inside. */
export const Menu = BaseMenu.Root;
export type MenuProps = BaseMenu.Root.Props;

/**
 * The control that opens the menu. Pass your own button with `render`, for example
 * `<MenuTrigger render={<Button variant="secondary" />}>Export</MenuTrigger>`.
 */
export const MenuTrigger = BaseMenu.Trigger;
export type MenuTriggerProps = BaseMenu.Trigger.Props;

export interface MenuContentProps extends Omit<BaseMenu.Popup.Props, "className"> {
  className?: string;
  /** Side of the trigger to open on. Flips when there is no room. @default "bottom" */
  side?: BaseMenu.Positioner.Props["side"];
  /** Alignment along that side. @default "start" */
  align?: BaseMenu.Positioner.Props["align"];
  /** Gap between trigger and menu, in pixels. @default 4 */
  sideOffset?: number;
  /** Shift along the side, in pixels. @default 0 */
  alignOffset?: number;
  /** On phones, open as a sheet along the bottom edge, within thumb reach. @default true */
  sheetOnPhone?: boolean;
  /** Opens beside this instead of the trigger: an element, or a point as a virtual element. */
  anchor?: BaseMenu.Positioner.Props["anchor"];
}

const menuPopupClasses = [
  "max-h-(--available-height) min-w-32 max-w-80 overflow-y-auto rounded-menu border border-menu-border",
  "bg-menu-background p-1 text-menu-item-text shadow-overlay outline-none",
  popupMotion,
].join(" ");

const menuPositionerClasses = cn(layer.popover, "outline-none");

/** The floating list of actions. Grows out of its trigger and keeps to the screen edges. */
export function MenuContent({
  className,
  side = "bottom",
  align = "start",
  sideOffset = 4,
  alignOffset = 0,
  sheetOnPhone = true,
  anchor,
  children,
  ...rest
}: MenuContentProps): ReactElement {
  return (
    <BaseMenu.Portal>
      {sheetOnPhone && <BaseMenu.Backdrop className={cn(phoneSheetScrim, layer.popover)} />}
      <BaseMenu.Positioner
        anchor={anchor}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={8}
        className={cn(menuPositionerClasses, sheetOnPhone && phoneSheetPositioner)}
      >
        <BaseMenu.Popup
          {...rest}
          className={cn(menuPopupClasses, sheetOnPhone && phoneSheetPopup, className)}
        >
          {sheetOnPhone && <div aria-hidden className={cn(sheetHandle, "md:hidden")} />}
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export const menuItemStyles = tv({
  base: [
    "flex h-control-md w-full cursor-pointer select-none items-center gap-2 rounded-control px-2",
    "max-md:h-control-lg",
    "type-body-compact-01 text-menu-item-text outline-none",
    "transition-colors duration-fast-01 ease-productive-standard",
    "data-[highlighted]:bg-menu-item-background-hover data-[highlighted]:active:bg-menu-item-background-active",
    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
    "[&_svg]:size-icon-sm [&_svg]:shrink-0 [&_svg]:text-menu-item-icon",
  ],
  variants: {
    tone: {
      default: "",
      danger: [
        "text-menu-item-danger-text [&_svg]:text-current",
        "data-[highlighted]:bg-menu-item-danger-background-hover data-[highlighted]:active:bg-menu-item-danger-background-active",
      ],
    },
  },
  defaultVariants: { tone: "default" },
});

interface ItemExtras {
  /** Icon before the label. */
  icon?: ReactNode;
  /** Keyboard shortcut shown at the end, for example `["mod", "d"]`. The app handles the keys. */
  shortcut?: readonly string[];
  /** Red, for actions that delete, remove or end something: Delete, Remove, Sign Out. @default "default" */
  tone?: "default" | "danger";
  className?: string;
}

function ItemInside({ icon, shortcut, children }: ItemExtras & { children?: ReactNode }) {
  return (
    <>
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut && <Kbd keys={shortcut} tone="plain" className="ms-4" />}
    </>
  );
}

export interface MenuItemProps extends Omit<BaseMenu.Item.Props, "className">, ItemExtras {}

/** One action in a menu. Closes the menu when chosen. */
export function MenuItem({
  icon,
  shortcut,
  tone,
  className,
  children,
  ...rest
}: MenuItemProps): ReactElement {
  return (
    <BaseMenu.Item {...rest} className={menuItemStyles({ tone, class: className })}>
      <ItemInside icon={icon} shortcut={shortcut}>
        {children}
      </ItemInside>
    </BaseMenu.Item>
  );
}

export interface MenuLinkItemProps extends Omit<BaseMenu.LinkItem.Props, "className">, ItemExtras {
  /** Closes the menu when people choose the link. @default true */
  closeOnClick?: boolean;
}

/** A menu entry that goes to another page. Pass a router link with `render` if needed. */
export function MenuLinkItem({
  icon,
  shortcut,
  tone,
  closeOnClick = true,
  className,
  children,
  ...rest
}: MenuLinkItemProps): ReactElement {
  return (
    <BaseMenu.LinkItem
      {...rest}
      closeOnClick={closeOnClick}
      className={menuItemStyles({ tone, class: className })}
    >
      <ItemInside icon={icon} shortcut={shortcut}>
        {children}
      </ItemInside>
    </BaseMenu.LinkItem>
  );
}

/** A line between groups of actions. */
export function MenuSeparator({ className, ...rest }: ComponentProps<"div">): ReactElement {
  return (
    <BaseMenu.Separator {...rest} className={cn("-mx-1 my-1 h-px bg-menu-divider", className)} />
  );
}

/** Groups related actions under a MenuGroupLabel. */
export const MenuGroup = BaseMenu.Group;

/** A heading for a MenuGroup, in Title Case. */
export function MenuGroupLabel({
  className,
  ...rest
}: Omit<BaseMenu.GroupLabel.Props, "className"> & { className?: string }): ReactElement {
  return (
    <BaseMenu.GroupLabel
      {...rest}
      className={cn("px-2 pt-2 pb-1 type-label-01 text-menu-group-label", className)}
    />
  );
}

/** Groups radio items: only one of them can be chosen, like Sort By options. */
export const MenuRadioGroup = BaseMenu.RadioGroup;
export type MenuRadioGroupProps = BaseMenu.RadioGroup.Props;

/** The space before an item's label where a check mark or dot shows, so labels line up. */
function Indicator({ children }: { children: ReactNode }) {
  return <span className="flex size-icon-sm shrink-0 items-center justify-center">{children}</span>;
}

export interface MenuCheckboxItemProps
  extends Omit<BaseMenu.CheckboxItem.Props, "className">,
    Omit<ItemExtras, "icon" | "tone"> {}

/**
 * An option that turns on and off, such as Show Archived. Stays open when chosen, so people
 * can change several in a row.
 */
export function MenuCheckboxItem({
  shortcut,
  className,
  children,
  closeOnClick = false,
  ...rest
}: MenuCheckboxItemProps): ReactElement {
  return (
    <BaseMenu.CheckboxItem
      {...rest}
      closeOnClick={closeOnClick}
      className={menuItemStyles({ class: className })}
    >
      <Indicator>
        <BaseMenu.CheckboxItemIndicator>
          <Icon icon={Check} size="sm" weight="bold" className="text-menu-item-text" />
        </BaseMenu.CheckboxItemIndicator>
      </Indicator>
      <ItemInside shortcut={shortcut}>{children}</ItemInside>
    </BaseMenu.CheckboxItem>
  );
}

export interface MenuRadioItemProps
  extends Omit<BaseMenu.RadioItem.Props, "className">,
    Omit<ItemExtras, "icon" | "tone"> {}

/** One choice in a MenuRadioGroup. Shows a dot when chosen. */
export function MenuRadioItem({
  shortcut,
  className,
  children,
  closeOnClick = false,
  ...rest
}: MenuRadioItemProps): ReactElement {
  return (
    <BaseMenu.RadioItem
      {...rest}
      closeOnClick={closeOnClick}
      className={menuItemStyles({ class: className })}
    >
      <Indicator>
        <BaseMenu.RadioItemIndicator>
          <span className="block size-1.5 rounded-full bg-menu-item-text" />
        </BaseMenu.RadioItemIndicator>
      </Indicator>
      <ItemInside shortcut={shortcut}>{children}</ItemInside>
    </BaseMenu.RadioItem>
  );
}

/** Holds a submenu: a MenuSubmenuTrigger and a MenuSubmenuContent. */
export const MenuSubmenu = BaseMenu.SubmenuRoot;
export type MenuSubmenuProps = BaseMenu.SubmenuRoot.Props;

export interface MenuSubmenuTriggerProps
  extends Omit<BaseMenu.SubmenuTrigger.Props, "className">,
    Omit<ItemExtras, "shortcut" | "tone"> {}

/**
 * The item that opens a submenu, with an arrow at the end. Opens on hover (with a safe path
 * for the pointer), on click, or with the right arrow key.
 */
export function MenuSubmenuTrigger({
  icon,
  className,
  children,
  ...rest
}: MenuSubmenuTriggerProps): ReactElement {
  return (
    <BaseMenu.SubmenuTrigger
      {...rest}
      className={menuItemStyles({
        class: cn("data-[popup-open]:bg-menu-item-background-hover", className),
      })}
    >
      <ItemInside icon={icon}>{children}</ItemInside>
      <Icon icon={CaretRight} size="sm" />
    </BaseMenu.SubmenuTrigger>
  );
}

/** The list a submenu opens, beside its trigger. */
export function MenuSubmenuContent(props: MenuContentProps): ReactElement {
  return <MenuContent side="inline-end" align="start" sideOffset={2} alignOffset={-5} {...props} />;
}

/** Holds a context menu: a ContextMenuTrigger area and a ContextMenuContent. */
export const ContextMenu = BaseContextMenu.Root;
export type ContextMenuProps = BaseContextMenu.Root.Props;

/**
 * The area that opens the menu on right-click, or a long press on touch screens. Every action
 * in a context menu must also be reachable another way, such as a row's More button.
 */
export const ContextMenuTrigger = BaseContextMenu.Trigger;
export type ContextMenuTriggerProps = BaseContextMenu.Trigger.Props;

export interface ContextMenuContentProps extends Omit<BaseMenu.Popup.Props, "className"> {
  className?: string;
  /** On phones, open as a sheet along the bottom edge. @default true */
  sheetOnPhone?: boolean;
}

/** The menu that opens at the pointer. Takes the same items as MenuContent. */
export function ContextMenuContent({
  className,
  sheetOnPhone = true,
  children,
  ...rest
}: ContextMenuContentProps): ReactElement {
  return (
    <BaseContextMenu.Portal>
      {sheetOnPhone && <BaseContextMenu.Backdrop className={cn(phoneSheetScrim, layer.popover)} />}
      <BaseContextMenu.Positioner
        collisionPadding={8}
        className={cn(menuPositionerClasses, sheetOnPhone && phoneSheetPositioner)}
      >
        <BaseContextMenu.Popup
          {...rest}
          className={cn(menuPopupClasses, sheetOnPhone && phoneSheetPopup, className)}
        >
          {sheetOnPhone && <div aria-hidden className={cn(sheetHandle, "md:hidden")} />}
          {children}
        </BaseContextMenu.Popup>
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}
