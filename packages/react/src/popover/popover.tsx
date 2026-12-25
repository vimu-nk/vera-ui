import { Popover as BasePopover } from "@base-ui/react/popover";
import type { ReactElement, ReactNode } from "react";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import {
  layer,
  phoneSheetPopup,
  phoneSheetPositioner,
  phoneSheetScrim,
  sheetHandle,
} from "../lib/overlay";
import { popupMotion } from "../tooltip/tooltip";

/** Holds a popover's open state. Put a PopoverTrigger and a PopoverContent inside. */
export const Popover = BasePopover.Root;
export type PopoverProps = BasePopover.Root.Props;

/**
 * The button that opens the popover. Pass your own with `render`, for example
 * `<PopoverTrigger render={<Button variant="secondary" />}>Filters</PopoverTrigger>`.
 */
export const PopoverTrigger = BasePopover.Trigger;
export type PopoverTriggerProps = BasePopover.Trigger.Props;

/** Closes the popover. Pass your own button with `render`. */
export const PopoverClose = BasePopover.Close;

/** The floating surface shared by Popover, Info Tip, Confirm Popover and Preview Card. */
export const popoverSurface =
  "rounded-popover border border-popover-border bg-popover-background text-popover-text shadow-overlay outline-none";

export interface PopoverContentProps extends Omit<BasePopover.Popup.Props, "className" | "title"> {
  /** A short heading in Title Case. Also names the popover for screen readers. */
  title?: ReactNode;
  /** A sentence under the title. */
  description?: ReactNode;
  /** Buttons along the bottom, for example Apply and Reset on a filter. */
  footer?: ReactNode;
  /** Shows a ✕ in the corner. On by default when there is a title. */
  showClose?: boolean;
  /** Side of the trigger to open on. Flips when there is no room. @default "bottom" */
  side?: BasePopover.Positioner.Props["side"];
  /** @default "center" */
  align?: BasePopover.Positioner.Props["align"];
  /** Gap between trigger and popover, in pixels. @default 6 */
  sideOffset?: number;
  /** Opens beside something other than the trigger, such as a bar on a schedule. */
  anchor?: BasePopover.Positioner.Props["anchor"];
  /** Width: `sm` 16rem, `md` 20rem, `lg` 28rem, or `auto` to fit the content. @default "md" */
  width?: "sm" | "md" | "lg" | "auto";
  /** On phones, open as a sheet along the bottom edge. @default true */
  sheetOnPhone?: boolean;
  /** `none` lets a list or a panel with its own scrolling reach the edges. @default "md" */
  padding?: "md" | "none";
  className?: string;
}

const widths = { sm: "w-64", md: "w-80", lg: "w-[28rem]", auto: "w-max" } as const;

/**
 * A panel that opens from a button and can hold anything: a filter, a small form, details.
 * Grows out of its trigger on desktop and rises as a sheet on phones.
 */
export function PopoverContent({
  title,
  description,
  footer,
  showClose,
  side = "bottom",
  align = "center",
  sideOffset = 6,
  anchor,
  width = "md",
  sheetOnPhone = true,
  padding = "md",
  className,
  children,
  ...rest
}: PopoverContentProps): ReactElement {
  const close = showClose ?? Boolean(title);
  return (
    <BasePopover.Portal>
      {sheetOnPhone && <BasePopover.Backdrop className={cn(phoneSheetScrim, layer.popover)} />}
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        anchor={anchor}
        collisionPadding={8}
        className={cn(layer.popover, "outline-none", sheetOnPhone && phoneSheetPositioner)}
      >
        <BasePopover.Popup
          {...rest}
          className={cn(
            popoverSurface,
            "flex max-h-(--available-height) max-w-[calc(100vw-1rem)] flex-col type-body-compact-01",
            widths[width],
            popupMotion,
            sheetOnPhone && phoneSheetPopup,
            className,
          )}
        >
          {sheetOnPhone && <div aria-hidden className={cn(sheetHandle, "md:hidden")} />}
          {(title || close) && (
            <div className="flex items-start gap-2 ps-4 pe-2 pt-3">
              <div className="min-w-0 flex-1 pt-1">
                {title && (
                  <BasePopover.Title className="type-heading-compact-01 text-popover-title">
                    {title}
                  </BasePopover.Title>
                )}
              </div>
              {close && <BasePopover.Close render={<CloseButton />} />}
            </div>
          )}
          <div
            className={cn(
              "min-h-0 flex-1",
              padding === "md" && "overflow-y-auto px-4 pb-4",
              padding === "md" && (title || close ? "pt-1" : "pt-3"),
            )}
          >
            {description && (
              <BasePopover.Description className="mb-3 text-popover-text">
                {description}
              </BasePopover.Description>
            )}
            {children}
          </div>
          {footer && (
            <div className="flex justify-end gap-2 border-popover-border border-t px-4 py-3">
              {footer}
            </div>
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
