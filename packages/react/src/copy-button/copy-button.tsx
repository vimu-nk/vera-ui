import { Check, Copy, WarningCircle } from "@phosphor-icons/react";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { Tooltip } from "../tooltip/tooltip";

type CopyState = "idle" | "copied" | "failed";

export interface CopyButtonProps
  extends Omit<
    ButtonProps,
    "children" | "onClick" | "onCopy" | "value" | "startIcon" | "endIcon" | "iconOnly"
  > {
  /** The text to copy, or a function that returns it when clicked. */
  value: string | (() => string);
  /** What it copies: "Copy", or "Copy Link" when there is more than one. @default "Copy" */
  label?: string;
  /** Shown for two seconds after copying. @default "Copied" */
  copiedLabel?: string;
  /** Shown when the browser blocks the clipboard. @default "Copy Failed" */
  failedLabel?: string;
  /** Only the icon, with the label as a tooltip. Good next to IDs and codes. */
  iconOnly?: boolean;
  /** How long the confirmation stays, in milliseconds. @default 2000 */
  resetAfter?: number;
  /** Called after the text is on the clipboard. */
  onCopy?: (text: string) => void;
}

/**
 * Copies text such as an ID, link or API key. The icon turns into a check and the label
 * says "Copied" for two seconds; screen readers hear it too.
 */
export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Copy Failed",
  iconOnly = false,
  resetAfter = 2000,
  onCopy,
  variant = iconOnly ? "ghost" : "secondary",
  size,
  ...rest
}: CopyButtonProps): ReactElement {
  const [state, setState] = useState<CopyState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const text = typeof value === "function" ? value() : value;
    let next: CopyState = "copied";
    try {
      await navigator.clipboard.writeText(text);
      onCopy?.(text);
    } catch {
      next = "failed";
    }
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), resetAfter);
  };

  const shown = state === "copied" ? copiedLabel : state === "failed" ? failedLabel : label;
  const icon = state === "copied" ? Check : state === "failed" ? WarningCircle : Copy;
  const iconNode = (
    // The key restarts the small pop-in each time the icon changes.
    <span
      key={state}
      className={cn(
        "inline-flex",
        state !== "idle" && "animate-pop reduced-motion:animate-none",
        state === "copied" && "text-support-success-icon",
        state === "failed" && "text-support-danger-icon",
      )}
    >
      <Icon icon={icon} weight={state === "idle" ? "regular" : "bold"} />
    </span>
  );

  const button = (
    <Button
      {...rest}
      variant={variant}
      size={size}
      iconOnly={iconOnly}
      aria-label={iconOnly ? label : undefined}
      onClick={copy}
      startIcon={iconOnly ? undefined : iconNode}
    >
      {iconOnly ? iconNode : shown}
    </Button>
  );

  return (
    <>
      {iconOnly ? (
        <Tooltip content={shown} open={state !== "idle" ? true : undefined}>
          {button}
        </Tooltip>
      ) : (
        button
      )}
      <span role="status" className="sr-only">
        {state === "idle" ? "" : shown}
      </span>
    </>
  );
}
