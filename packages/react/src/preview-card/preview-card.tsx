import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../lib/cn";
import { layer } from "../lib/overlay";
import { popoverSurface } from "../popover/popover";
import { popupMotion } from "../tooltip/tooltip";

export interface PreviewCardProps {
  /**
   * The link that shows the card on hover or keyboard focus, for example a person's name or
   * an order number. It must be a real link: on touch screens tapping it simply opens it.
   */
  children: ReactElement;
  /** What the card shows: a summary of the thing the link goes to. */
  content: ReactNode;
  /** Milliseconds of hovering before the card opens. @default 600 */
  delay?: number;
  /** Milliseconds before it closes once the pointer leaves. @default 300 */
  closeDelay?: number;
  /** @default "bottom" */
  side?: "top" | "bottom" | "left" | "right";
  /** @default "start" */
  align?: "start" | "center" | "end";
  className?: string;
}

/**
 * A card that appears when you hover a link, so people can check a record without leaving
 * the page: who an employee is, what an order holds. Everything in it must also be on the page
 * the link opens, because touch screens and screen readers skip it.
 */
export function PreviewCard({
  children,
  content,
  delay = 600,
  closeDelay = 300,
  side = "bottom",
  align = "start",
  className,
}: PreviewCardProps): ReactElement {
  return (
    <BasePreviewCard.Root>
      <BasePreviewCard.Trigger render={children} delay={delay} closeDelay={closeDelay} />
      <BasePreviewCard.Portal>
        <BasePreviewCard.Positioner
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          className={layer.popover}
        >
          <BasePreviewCard.Popup
            className={cn(popoverSurface, "w-80 p-4 type-body-compact-01", popupMotion, className)}
          >
            {content}
          </BasePreviewCard.Popup>
        </BasePreviewCard.Positioner>
      </BasePreviewCard.Portal>
    </BasePreviewCard.Root>
  );
}
