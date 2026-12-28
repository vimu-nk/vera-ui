import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
} from "react";
import { CloseButton } from "../icon-button/icon-button";
import { cn, tv } from "../lib/cn";
import { useGuardedOpen } from "../lib/guarded-open";
import {
  firstField,
  layer,
  modalDescription,
  modalMotion,
  modalSurface,
  modalTitle,
  modalViewport,
  scrim,
  smooth,
  springStyle,
  useScrollEdges,
} from "../lib/overlay";
import { useStepMotion } from "../lib/step-motion";
import { useWords } from "../lib/use-words";
import { UnsavedChangesDialog } from "../unsaved-changes/unsaved-changes";
import { dialogWords } from "./words";

interface DialogContextValue {
  close: () => void;
  modal: boolean;
  open: boolean;
  locked: boolean;
}

const Context = createContext<DialogContextValue>({
  close: () => {},
  modal: true,
  open: false,
  locked: false,
});

/** Closes the surrounding Dialog or Drawer from code, skipping the unsaved-changes question: call it after a save. */
export function useDialog(): { close: () => void } {
  return { close: useContext(Context).close };
}

export { Context as DialogContext };

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * True while the dialog holds unsaved changes. Closing (✕, Cancel, Escape) then asks
   * Keep Editing or Discard Changes first.
   */
  dirty?: boolean;
  /**
   * True while something runs that closing would cut off, such as an upload. Nothing that people
   * do closes the dialog then, and it does not ask about unsaved changes. `useDialog().close()`
   * still works, for when the work is done. @default false
   */
  locked?: boolean;
  /**
   * `false` lets people keep using the page while the dialog is open, for side tasks such as
   * a calculator or notes. @default true
   */
  modal?: boolean;
  children: ReactNode;
}

/** Holds a dialog's open state. Put a DialogTrigger and a DialogContent inside. */
export function Dialog({
  open,
  defaultOpen,
  onOpenChange,
  dirty,
  locked = false,
  modal = true,
  children,
}: DialogProps): ReactElement {
  const state = useGuardedOpen({ open, defaultOpen, onOpenChange, dirty, locked });
  return (
    <Context.Provider value={{ close: state.close, modal, open: state.open, locked }}>
      <BaseDialog.Root
        open={state.open}
        onOpenChange={state.request}
        modal={modal}
        disablePointerDismissal={!modal}
      >
        {children}
      </BaseDialog.Root>
      <UnsavedChangesDialog
        open={state.asking}
        onKeepEditing={state.keepEditing}
        onDiscard={state.discard}
      />
    </Context.Provider>
  );
}

/** The button that opens the dialog. Pass your own with `render`. */
export const DialogTrigger = BaseDialog.Trigger;
export type DialogTriggerProps = BaseDialog.Trigger.Props;

/**
 * Closes the dialog (asking first when there are unsaved changes). Pass your own button with
 * `render`. It is off while the dialog is `locked`.
 */
export function DialogClose(props: BaseDialog.Close.Props): ReactElement {
  const { locked } = useContext(Context);
  // Off, but it keeps its place and the focus. The root itself refuses the click.
  const off = locked ? { "aria-disabled": true, "data-disabled": "" } : undefined;
  return <BaseDialog.Close {...props} {...off} />;
}

const dialogStyles = tv({
  slots: { viewport: modalViewport, popup: modalSurface },
  variants: {
    size: {
      sm: { popup: "max-w-[25rem]" },
      md: { popup: "max-w-[35rem]" },
      lg: {
        viewport: "max-md:p-0",
        popup: "max-w-[50rem] max-md:h-dvh max-md:max-h-none max-md:rounded-none max-md:border-0",
      },
      full: {
        viewport: "max-md:p-0",
        popup:
          "h-[calc(100dvh-2rem)] max-w-[calc(100vw-2rem)] max-md:h-dvh max-md:max-h-none max-md:max-w-none max-md:rounded-none max-md:border-0",
      },
    },
  },
  defaultVariants: { size: "md" },
});

export interface DialogContentProps {
  /** Names the task in Title Case: "Edit Employee". */
  title: ReactNode;
  /** A sentence under the title, when the task needs explaining. */
  description?: ReactNode;
  /** The body. Scrolls when tall; the header and footer stay put. */
  children?: ReactNode;
  /** Buttons along the bottom, primary last: Cancel, Save Changes. */
  footer?: ReactNode;
  /**
   * `sm` 25rem for short questions, `md` 35rem for most forms, `lg` 50rem for wide content,
   * `full` for big jobs that need the whole screen. `lg` and `full` fill phones. @default "md"
   */
  size?: "sm" | "md" | "lg" | "full";
  /** Shows the ✕ in the corner. @default true */
  showClose?: boolean;
  /** For a short flow of 2 to 4 steps in one dialog: the current step, from 1. */
  step?: number;
  /** How many steps the flow has. Shows "Step 2 of 4" and a segmented bar in the header. */
  stepCount?: number;
  /**
   * Where focus starts. By default the first field, or the first button when there is none. On
   * touch screens it starts on the dialog itself, so the keyboard doesn't cover it.
   */
  initialFocus?: BaseDialog.Popup.Props["initialFocus"];
  className?: string;
}

/**
 * A window over the page for one focused task. The page behind dims and stays still; Escape
 * or the ✕ closes it and focus returns to the button that opened it.
 */
export function DialogContent({
  title,
  description,
  children,
  footer,
  size = "md",
  showClose = true,
  step,
  stepCount,
  initialFocus,
  className,
}: DialogContentProps): ReactElement {
  const { modal, open } = useContext(Context);
  const styles = dialogStyles({ size });
  const body = useScrollEdges<HTMLDivElement>();
  const steps = step !== undefined && stepCount !== undefined && stepCount > 1;
  const popup = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const last = useRef({ step, open });
  const playStep = useStepMotion("x");

  useLayoutEffect(() => {
    const { step: from, open: wasOpen } = last.current;
    last.current = { step, open };
    // Starting over while the dialog opens or closes is not a step.
    if (!open || !wasOpen) return;
    if (from === undefined || step === undefined || from === step) return;
    if (body.area.current) body.area.current.scrollTop = 0;
    playStep(step > from ? 1 : -1, heading.current, body.area.current);
  }, [step, open, playStep, body.area]);

  return (
    <BaseDialog.Portal>
      {modal && <BaseDialog.Backdrop className={cn(scrim, layer.dialog)} />}
      <BaseDialog.Viewport
        className={cn(styles.viewport(), layer.dialog, !modal && "pointer-events-none")}
      >
        <BaseDialog.Popup
          ref={popup}
          initialFocus={
            initialFocus ??
            ((way) => (way === "touch" ? popup.current : (firstField(body.area.current) ?? true)))
          }
          style={springStyle(smooth)}
          className={cn(styles.popup(), modalMotion, "pointer-events-auto", className)}
        >
          <div
            className={cn(
              "flex shrink-0 items-start gap-3 border-b px-6 pt-5 pb-4 transition-colors",
              body.top ? "border-modal-divider" : "border-transparent",
            )}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {steps && <DialogSteps step={step} stepCount={stepCount} />}
              <div ref={heading} className="flex flex-col gap-1">
                <BaseDialog.Title className={modalTitle}>{title}</BaseDialog.Title>
                {description && (
                  <BaseDialog.Description className={modalDescription}>
                    {description}
                  </BaseDialog.Description>
                )}
              </div>
            </div>
            {showClose && <DialogClose render={<CloseButton className="-me-2 -mt-1" />} />}
          </div>
          <div
            ref={body.ref}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-5 type-body-01"
          >
            {children}
          </div>
          {footer && (
            <div
              className={cn(
                "flex shrink-0 flex-wrap items-center justify-end gap-2 border-t px-6 py-4 transition-colors",
                body.bottom ? "border-modal-divider" : "border-transparent",
              )}
            >
              {footer}
            </div>
          )}
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

/** "Step 2 of 4" with a segmented bar: Vera's meter style, used for progress through a short flow. */
function DialogSteps({ step, stepCount }: { step: number; stepCount: number }): ReactElement {
  const words = useWords("dialog", dialogWords);
  return (
    <div className="mb-1 flex flex-col gap-1.5">
      <span className="type-label-01 text-modal-step">{words.step(step, stepCount)}</span>
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length: stepCount }, (_, index) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: segments are positional
            key={index}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-moderate-01",
              index + 1 < step && "bg-modal-step-done",
              index + 1 === step && "bg-modal-step-current",
              index + 1 > step && "bg-modal-step-todo",
            )}
          />
        ))}
      </div>
    </div>
  );
}
