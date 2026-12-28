import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { type ReactElement, type ReactNode, useRef } from "react";
import { DialogClose, DialogContext } from "../dialog/dialog";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useGuardedOpen } from "../lib/guarded-open";
import { firstField, layer, smooth, springStyle } from "../lib/overlay";
import { Page, type PageProps } from "../page/page";
import { UnsavedChangesDialog } from "../unsaved-changes/unsaved-changes";

export interface FullScreenTaskProps {
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** True while there are unsaved changes: closing then asks Keep Editing or Discard Changes. */
  dirty?: boolean;
  /**
   * True while something runs that closing would cut off, such as an upload. Nothing that people
   * do closes it then. `useDialog().close()` still works. @default false
   */
  locked?: boolean;
  /** The button that opens it. */
  trigger?: ReactElement<Record<string, unknown>>;
  /** The job, in Title Case: "New Booking". */
  title: string;
  /** Beside the title: which record it is about, or "Draft saved 2 min ago". */
  note?: ReactNode;
  /** Quiet actions beside the close button, such as Save as Draft. */
  actions?: ReactNode;
  /** The work itself. A Wizard or a Form Layout fits here. */
  children: ReactNode;
  /** An Action Bar with the main action. A Wizard brings its own. */
  footer?: ReactNode;
  /** How wide the work may grow. @default "form" */
  width?: PageProps["width"];
  /** Gives the work exactly the height that is left, for a board or a map. */
  fill?: boolean;
  /** What the close button says. @default "Close" */
  closeLabel?: string;
  className?: string;
}

/**
 * Covers the whole page for one big job, such as a new booking or a payroll run, so nothing else
 * asks for attention. Closing it brings people back to exactly where they were. For a few fields,
 * a Dialog or a Drawer is enough.
 */
export function FullScreenTask({
  open,
  defaultOpen,
  onOpenChange,
  dirty,
  locked = false,
  trigger,
  title,
  note,
  actions,
  children,
  footer,
  width = "form",
  fill = false,
  closeLabel,
  className,
}: FullScreenTaskProps): ReactElement {
  const popup = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const state = useGuardedOpen({ open, defaultOpen, onOpenChange, dirty, locked });
  return (
    <DialogContext.Provider value={{ close: state.close, modal: true, open: state.open, locked }}>
      <BaseDialog.Root open={state.open} onOpenChange={state.request}>
        {trigger && <BaseDialog.Trigger render={trigger} />}
        <BaseDialog.Portal>
          <BaseDialog.Popup
            ref={popup}
            initialFocus={(way) =>
              way === "touch" ? popup.current : (firstField(body.current) ?? true)
            }
            style={springStyle(smooth)}
            className={cn(
              layer.dialog,
              "fixed inset-0 flex flex-col bg-full-task-background text-full-task-title outline-none",
              "transition-[opacity,translate] duration-(--vera-spring-ms) ease-(--vera-spring)",
              "data-[starting-style]:translate-y-8 data-[starting-style]:opacity-0",
              "data-[ending-style]:translate-y-4 data-[ending-style]:opacity-0 data-[ending-style]:duration-fast-02 data-[ending-style]:ease-productive-exit",
              "reduced-motion:data-[starting-style]:translate-y-0 reduced-motion:data-[ending-style]:translate-y-0",
              // The frame of the app is not here, so nothing takes room at the top or the bottom.
              "[--vera-shell-bottom:0px] [--vera-shell-gutter:0px] [--vera-shell-top:0px]",
              className,
            )}
          >
            <div
              className={cn(
                "flex min-h-14 shrink-0 items-center gap-3 border-b border-full-task-border bg-full-task-header-background ps-8 pe-4 max-md:ps-4 max-md:pe-2",
                "pt-[env(safe-area-inset-top)]",
              )}
            >
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
                <BaseDialog.Title className="m-0 min-w-0 truncate type-heading-02 text-full-task-title">
                  {title}
                </BaseDialog.Title>
                {note && (
                  <div className="min-w-0 truncate type-body-compact-01 text-full-task-note">
                    {note}
                  </div>
                )}
              </div>
              {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
              <DialogClose render={<CloseButton label={closeLabel} />} />
            </div>
            <div
              ref={body}
              className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
            >
              <Page width={width} fill={fill} footer={footer} className="flex-[1_0_auto]">
                {children}
              </Page>
            </div>
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      </BaseDialog.Root>
      <UnsavedChangesDialog
        open={state.asking}
        onKeepEditing={state.keepEditing}
        onDiscard={state.discard}
      />
    </DialogContext.Provider>
  );
}
