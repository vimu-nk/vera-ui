import { CaretDown, DotsThree, DotsThreeVertical } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button";
import { ButtonGroup } from "../button-group/button-group";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { Menu, MenuContent, type MenuContentProps, MenuTrigger } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import { menuButtonWords } from "./words";

/** The caret turns over while its menu is open, not while a tooltip is. */
const caret = (
  <span className="inline-flex transition-transform duration-fast-02 ease-productive-standard in-aria-expanded:rotate-180 reduced-motion:transition-none">
    <Icon icon={CaretDown} weight="bold" />
  </span>
);

interface MenuPlacement {
  /** Which edge of the button the menu lines up with. */
  align?: MenuContentProps["align"];
  /** Where the menu opens. It moves by itself when there is no room. @default "bottom" */
  side?: MenuContentProps["side"];
}

export interface MenuButtonProps
  extends Omit<ButtonProps, "endIcon" | "iconOnly" | "href" | "target" | "rel">,
    MenuPlacement {
  /** How much it stands out. @default "secondary" */
  variant?: ButtonProps["variant"];
  /** The button label in Title Case, for example "Export". */
  label: ReactNode;
  /** The menu: MenuItem, MenuSeparator, MenuGroup and MenuLinkItem elements. */
  children: ReactNode;
  /** Opens on hover as well as click. Use sparingly. */
  openOnHover?: boolean;
}

/**
 * A button with a ▾ that opens a list of related actions, such as Export ▾ with CSV,
 * Excel and PDF. Use it when no one action is the main one.
 */
export function MenuButton({
  label,
  children,
  align,
  side,
  openOnHover,
  variant = "secondary",
  ...rest
}: MenuButtonProps): ReactElement {
  return (
    <Menu>
      <MenuTrigger
        openOnHover={openOnHover}
        render={<Button {...rest} variant={variant} endIcon={caret} />}
      >
        {label}
      </MenuTrigger>
      <MenuContent align={align} side={side}>
        {children}
      </MenuContent>
    </Menu>
  );
}

export interface SplitButtonProps extends Omit<ButtonProps, "endIcon" | "iconOnly">, MenuPlacement {
  /** The main action's label, for example "Save". */
  children: ReactNode;
  /** Other ways to do the same thing, as menu items: "Save as Draft", "Save and Close". */
  menu: ReactNode;
  /** Screen reader and tooltip label for the ▾ part. @default "More Options" */
  menuLabel?: string;
}

/**
 * A main action with a ▾ beside it for its alternatives: Save | ▾ (Save as Draft, Save
 * and Close). The main part does the common thing in one click.
 */
export function SplitButton({
  children,
  menu,
  menuLabel: given,
  align = "end",
  side,
  variant = "primary",
  size,
  disabled,
  loading,
  className,
  ...rest
}: SplitButtonProps): ReactElement {
  const words = useWords("menuButton", menuButtonWords);
  const menuLabel = given ?? words.moreOptions;
  return (
    <ButtonGroup attached className={className}>
      <Button {...rest} variant={variant} size={size} disabled={disabled} loading={loading}>
        {children}
      </Button>
      <Menu>
        <Tooltip content={menuLabel}>
          <MenuTrigger
            render={
              <Button
                variant={variant}
                size={size}
                iconOnly
                disabled={disabled || loading}
                aria-label={menuLabel}
                className={cn(
                  "w-auto px-1.5",
                  // A hairline between the two halves, in the text color.
                  variant !== "secondary" && "border-s-current/30",
                )}
              />
            }
          >
            {caret}
          </MenuTrigger>
        </Tooltip>
        <MenuContent align={align} side={side}>
          {menu}
        </MenuContent>
      </Menu>
    </ButtonGroup>
  );
}

export interface OverflowMenuProps
  extends Omit<
      ButtonProps,
      | "children"
      | "iconOnly"
      | "startIcon"
      | "endIcon"
      | "href"
      | "target"
      | "rel"
      | "count"
      | "countMax"
      | "fullWidth"
    >,
    MenuPlacement {
  /** How much it stands out. @default "ghost" */
  variant?: ButtonProps["variant"];
  /** The menu items. */
  children: ReactNode;
  /** Says whose actions these are, for example "Actions for INV-2041". @default "More Actions" */
  label?: string;
  /** Dots side by side (in toolbars and headers) or stacked (in table rows and cards). @default "horizontal" */
  orientation?: "horizontal" | "vertical";
}

/**
 * The ⋯ button that holds less-used actions, in table rows, cards and page headers.
 * Keep the one or two most used actions visible beside it.
 */
export function OverflowMenu({
  children,
  label: given,
  orientation = "horizontal",
  align = "end",
  side,
  variant = "ghost",
  size,
  ...rest
}: OverflowMenuProps): ReactElement {
  const words = useWords("menuButton", menuButtonWords);
  const label = given ?? words.moreActions;
  return (
    <Menu>
      <Tooltip content={label}>
        <MenuTrigger
          render={<Button {...rest} variant={variant} size={size} iconOnly aria-label={label} />}
        >
          <Icon icon={orientation === "horizontal" ? DotsThree : DotsThreeVertical} weight="bold" />
        </MenuTrigger>
      </Tooltip>
      <MenuContent align={align} side={side}>
        {children}
      </MenuContent>
    </Menu>
  );
}
