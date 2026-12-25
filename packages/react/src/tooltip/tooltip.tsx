import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { Kbd } from "../kbd/kbd";
import { cn } from "../lib/cn";

/** Popups that grow out of their trigger and fade, quickly, and only fade under reduced motion. */
export const popupMotion = [
  "origin-(--transform-origin) transition-[opacity,scale] duration-fast-02 ease-productive-enter",
  "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
  "data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:ease-productive-exit",
  "reduced-motion:data-[starting-style]:scale-100 reduced-motion:data-[ending-style]:scale-100",
].join(" ");

export interface TooltipProviderProps {
  /** Milliseconds before the first tooltip opens. Later ones open at once. @default 500 */
  delay?: number;
  children: ReactNode;
}

/**
 * Put once near the root of an app. After one tooltip opens, the next opens without a
 * delay, so people can scan a toolbar quickly.
 */
export function TooltipProvider({ delay = 500, children }: TooltipProviderProps): ReactElement {
  return <BaseTooltip.Provider delay={delay}>{children}</BaseTooltip.Provider>;
}

export interface TooltipProps {
  /** Short text that names or explains the trigger. Keep it to one line. */
  content: ReactNode;
  /** A keyboard shortcut shown after the text, for example `["mod", "s"]`. */
  shortcut?: readonly string[];
  /** The element that shows the tooltip on hover and keyboard focus. It must take a ref. */
  children: ReactElement;
  /** Which side of the trigger to show on. @default "top" */
  side?: "top" | "bottom" | "left" | "right";
  /** Turns the tooltip off but keeps the trigger. */
  disabled?: boolean;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * A short label that appears on hover and keyboard focus. Use it to name icon buttons and
 * to show shortcuts, never for information people must read: touch screens never see it.
 */
export function Tooltip({
  content,
  shortcut,
  children,
  side = "top",
  disabled = false,
  open,
  onOpenChange,
  className,
}: TooltipProps): ReactElement {
  return (
    <BaseTooltip.Root
      disabled={disabled}
      open={open}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
    >
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className="z-(--vera-z-tooltip)"
        >
          <BaseTooltip.Popup
            className={cn(
              "flex max-w-72 items-center gap-2 rounded-tooltip bg-tooltip-background px-2 py-1",
              "type-helper-01 text-tooltip-text shadow-overlay",
              popupMotion,
              className,
            )}
          >
            <span>{content}</span>
            {shortcut && <Kbd keys={shortcut} tone="inverse" />}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
