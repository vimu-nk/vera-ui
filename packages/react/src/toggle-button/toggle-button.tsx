import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import type { ReactElement, ReactNode } from "react";
import { buttonStyles } from "../button/button";
import { Icon, type IconComponent } from "../icon/icon";
import { cn, tv } from "../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

export const toggleButtonStyles = tv({
  base: [
    "group/toggle",
    "data-[pressed]:border-toggle-border-pressed data-[pressed]:bg-toggle-background-pressed",
    "data-[pressed]:text-toggle-text-pressed data-[pressed]:hover:bg-toggle-background-pressed-hover",
    "data-[pressed]:[&_svg]:text-toggle-text-pressed",
  ],
});

/**
 * The icon of a toggle: it gets solid when it is on. Without a label it gets thicker instead,
 * because a solid "B" for Bold is a letter in a box. Needs `toggleButtonStyles` on the button.
 */
export function ToggleIcon({
  icon,
  iconOnly = false,
}: {
  icon: IconComponent;
  iconOnly?: boolean;
}): ReactElement {
  const change = "transition-[opacity,scale] duration-fast-02 reduced-motion:transition-none";
  return (
    <span className="inline-grid *:[grid-area:1/1]">
      <Icon icon={icon} className={cn(change, "group-data-[pressed]/toggle:opacity-0")} />
      <Icon
        icon={icon}
        weight={iconOnly ? "bold" : "fill"}
        className={cn(
          change,
          "scale-75 opacity-0",
          "group-data-[pressed]/toggle:scale-100 group-data-[pressed]/toggle:opacity-100",
        )}
      />
    </span>
  );
}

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
      {icon && <ToggleIcon icon={icon} iconOnly={iconOnly} />}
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
