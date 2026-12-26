import { Popover as BasePopover } from "@base-ui/react/popover";
import { ArrowRight, Info } from "@phosphor-icons/react";
import type { ReactElement, ReactNode } from "react";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { layer } from "../lib/overlay";
import { useWords } from "../lib/use-words";
import { popoverSurface } from "../popover/popover";
import { popupMotion } from "../tooltip/tooltip";
import { infoTipWords } from "./words";

export interface InfoTipProps {
  /** The explanation: one to three short sentences. */
  children: ReactNode;
  /** Optional heading in Title Case. */
  title?: ReactNode;
  /** Link for people who want more, shown as "Learn More". */
  href?: string;
  /** Text of the link. @default "Learn More" */
  linkLabel?: string;
  /**
   * Names the (i) button for screen readers. Say what it explains, for example
   * "About Overtime Rates". @default "More Information"
   */
  label?: string;
  /** @default "top" */
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
}

/**
 * A small (i) button that opens a short explanation. Unlike a tooltip it opens on click or
 * tap, works on touch screens and can hold a link, so it suits help text people need.
 * Carbon calls this a toggletip.
 */
export function InfoTip({
  children,
  title,
  href,
  linkLabel,
  label,
  side = "top",
  className,
}: InfoTipProps): ReactElement {
  const words = useWords("infoTip", infoTipWords);
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        aria-label={label ?? words.label}
        className={cn(
          "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full align-middle",
          "text-popover-info-icon outline-none transition-colors hover:text-popover-info-icon-hover",
          "focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-1",
          "data-[popup-open]:text-popover-info-icon-hover",
          className,
        )}
      >
        <Icon icon={Info} size="sm" weight="bold" />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className={layer.popover}
        >
          <BasePopover.Popup
            className={cn(
              popoverSurface,
              "w-max max-w-72 px-3 py-2.5 type-body-compact-01",
              popupMotion,
            )}
          >
            {title && (
              <BasePopover.Title className="mb-1 type-heading-compact-01 text-popover-title">
                {title}
              </BasePopover.Title>
            )}
            <BasePopover.Description render={<div />} className="text-popover-text">
              {children}
            </BasePopover.Description>
            {href && (
              <a
                href={href}
                className={cn(
                  "mt-2 inline-flex items-center gap-1 type-label-02 text-link-text underline-offset-2 hover:text-link-text-hover hover:underline",
                  "rounded-control outline-none focus-visible:outline-2 focus-visible:outline-focus",
                )}
              >
                {linkLabel ?? words.learnMore}
                <Icon icon={ArrowRight} size="xs" weight="bold" />
              </a>
            )}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
