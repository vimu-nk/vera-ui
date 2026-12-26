import { X } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Button, type ButtonProps } from "../button/button";
import { Icon, type IconComponent, type IconWeight } from "../icon/icon";
import { useWords } from "../lib/use-words";
import { Tooltip } from "../tooltip/tooltip";
import { closeButtonWords } from "./words";

export interface IconButtonProps
  extends Omit<
    ButtonProps,
    "children" | "iconOnly" | "startIcon" | "endIcon" | "count" | "countMax"
  > {
  /** How much it stands out. The quiet "ghost" suits most places. @default "ghost" */
  variant?: ButtonProps["variant"];
  /** The icon to show, for example `PencilSimple` from `@phosphor-icons/react`. */
  icon: IconComponent;
  /**
   * What the button does, in Title Case ("Edit Row"). Screen readers announce it and a
   * tooltip shows it on hover and keyboard focus. Required: an icon alone is ambiguous.
   */
  label: string;
  /** Shortcut shown in the tooltip, for example `["mod", "e"]`. The app handles the keys. */
  shortcut?: readonly string[];
  /**
   * False hides the tooltip when the label is visible nearby anyway. Text shows a shorter one
   * than the label, when the label also says which thing it acts on. @default true
   */
  tooltip?: boolean | string;
  /** Tooltip side. @default "top" */
  tooltipSide?: "top" | "bottom" | "left" | "right";
  /** How thick the lines of the icon are. "fill" suits something that is on. @default "regular" */
  iconWeight?: IconWeight;
}

/**
 * A square button with only an icon. Its label is always available: read by screen readers
 * and shown as a tooltip. Defaults to the quiet ghost style used in toolbars and tables.
 */
export function IconButton({
  icon,
  label,
  shortcut,
  tooltip = true,
  tooltipSide,
  iconWeight,
  variant = "ghost",
  ...rest
}: IconButtonProps): ReactElement {
  const button = (
    <Button {...rest} variant={variant} iconOnly aria-label={label}>
      <Icon icon={icon} weight={iconWeight} />
    </Button>
  );
  if (!tooltip) return button;
  return (
    <Tooltip content={tooltip === true ? label : tooltip} shortcut={shortcut} side={tooltipSide}>
      {button}
    </Tooltip>
  );
}

export interface CloseButtonProps extends Omit<IconButtonProps, "icon" | "label"> {
  /** Say what closes when there are several, for example "Close Details". @default "Close" */
  label?: string;
}

/** The ✕ that closes a panel, dialog, banner or message. */
export function CloseButton({
  label,
  size = "sm",
  tooltip = false,
  ...rest
}: CloseButtonProps): ReactElement {
  const words = useWords("closeButton", closeButtonWords);
  return (
    <IconButton {...rest} icon={X} label={label ?? words.close} size={size} tooltip={tooltip} />
  );
}
