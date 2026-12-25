import { Popover as BasePopover } from "@base-ui/react/popover";
import { type ReactElement, type ReactNode, useRef, useState } from "react";
import { Button } from "../button/button";
import { cn } from "../lib/cn";
import { layer } from "../lib/overlay";
import { popoverSurface } from "../popover/popover";
import { popupMotion } from "../tooltip/tooltip";

export interface ConfirmPopoverProps {
  /** The button that asks. It must take a ref, for example an IconButton or Button. */
  children: ReactElement;
  /** The question, in Title Case: "Remove This Row?" */
  title: ReactNode;
  /** One sentence on what happens, when the title alone is not enough. */
  description?: ReactNode;
  /** Names the action, never "OK": "Remove", "Archive". */
  confirmLabel: string;
  /** @default "Cancel" */
  cancelLabel?: string;
  /** Red confirm button for actions that delete or cannot be undone. @default "danger" */
  tone?: "danger" | "default";
  /** Runs on confirm. Return a promise to show a spinner until it settles. */
  onConfirm: () => unknown;
  /** @default "bottom" */
  side?: "top" | "bottom" | "left" | "right";
}

/**
 * A small "Are you sure?" beside the button that asked, for low-risk actions such as
 * removing a row. Lighter than an Alert Dialog. Focus starts on Cancel, so a stray Enter
 * never confirms.
 */
export function ConfirmPopover({
  children,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  side = "bottom",
}: ConfirmPopoverProps): ReactElement {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const confirm = async () => {
    const result = onConfirm();
    if (result instanceof Promise) {
      setPending(true);
      try {
        await result;
      } finally {
        setPending(false);
      }
    }
    setOpen(false);
  };

  return (
    <BasePopover.Root open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <BasePopover.Trigger render={children} />
      <BasePopover.Portal>
        <BasePopover.Positioner
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className={layer.popover}
        >
          <BasePopover.Popup
            role="alertdialog"
            initialFocus={cancelRef}
            className={cn(popoverSurface, "w-max max-w-80 p-3 type-body-compact-01", popupMotion)}
          >
            <BasePopover.Title className="type-heading-compact-01 text-popover-title">
              {title}
            </BasePopover.Title>
            {description && (
              <BasePopover.Description className="mt-1 text-popover-text">
                {description}
              </BasePopover.Description>
            )}
            <div className="mt-3 flex justify-end gap-2">
              <BasePopover.Close
                ref={cancelRef}
                disabled={pending}
                render={<Button variant="secondary" size="sm" />}
              >
                {cancelLabel}
              </BasePopover.Close>
              <Button
                variant={tone === "danger" ? "danger" : "primary"}
                size="sm"
                loading={pending}
                onClick={confirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
