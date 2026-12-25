import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import type { ReactElement, ReactNode } from "react";
import { buttonStyles } from "../button/button";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv } from "../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

export const toggleButtonStyles = tv({
  base: [
    "data-[pressed]:border-toggle-border-pressed data-[pressed]:bg-toggle-background-pressed",
    "data-[pressed]:text-toggle-text-pressed data-[pressed]:hover:bg-toggle-background-pressed-hover",
    "data-[pressed]:[&_svg]:text-toggle-text-pressed",
  ],
});

export interface ToggleButtonProps extends Omit<BaseToggle.Props, "className"> {
  className?: string;
  /** "secondary" has a border, "ghost" is quiet until pressed. @default "secondary" */
  variant?: "secondary" | "ghost";
  /** Its height, the same as for Button. @default "md" */
  size?: "sm" | "md" | "lg";
  /** Icon before the label, or the only content when `iconOnly`. */
  icon?: IconComponent;
  /**
   * Shows only the icon; `children` must then be a plain string, used as the label for
   * screen readers and the tooltip.
   */
  iconOnly?: boolean;
  /** Shortcut shown in the tooltip of an icon-only toggle. */
  shortcut?: readonly string[];
  /** The label. It says what is on or off, and stays the same in both states. */
  children?: ReactNode;
}

/**
 * A button that stays pressed, for an on or off setting that applies at once, such as
 * Bold, Pin Column or Show Map. Screen readers hear "pressed" or "not pressed". Keep the
 * label the same in both states.
 */
export function ToggleButton({
  variant = "secondary",
  size,
  icon,
  iconOnly = false,
  shortcut,
  className,
  children,
  ...rest
}: ToggleButtonProps): ReactElement {
  const label = typeof children === "string" ? children : undefined;
  const toggle = (
    <BaseToggle
      {...rest}
      aria-label={iconOnly ? label : undefined}
      className={cn(buttonStyles({ variant, size, iconOnly }), toggleButtonStyles(), className)}
    >
      {icon && <Icon icon={icon} />}
      {!iconOnly && children}
    </BaseToggle>
  );
  if (!iconOnly || !label) return toggle;
  return (
    <Tooltip content={label} shortcut={shortcut}>
      {toggle}
    </Tooltip>
  );
}
