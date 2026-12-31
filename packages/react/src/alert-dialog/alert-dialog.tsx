import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { Warning, WarningOctagon } from "@phosphor-icons/react";
import {
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { useGuardedOpen } from "../lib/guarded-open";
import { inputBoxStyles } from "../lib/input-styles";
import {
  layer,
  modalDescription,
  modalMotion,
  modalSurface,
  modalTitle,
  modalViewport,
  scrim,
  smooth,
  springStyle,
} from "../lib/overlay";
import { useWords, withNode } from "../lib/use-words";
import { alertDialogWords } from "./words";

interface AlertDialogContext {
  close: () => void;
  setLocked: (locked: boolean) => void;
}

const Context = createContext<AlertDialogContext | null>(null);

export interface AlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

/**
 * Holds an alert dialog's open state. Put an AlertDialogTrigger and an AlertDialogContent
 * inside, or control it with `open`. For a quick question from code, use `confirm()`.
 */
export function AlertDialog({
  open,
  defaultOpen,
  onOpenChange,
  children,
}: AlertDialogProps): ReactElement {
  const [locked, setLocked] = useState(false);
  const state = useGuardedOpen({ open, defaultOpen, onOpenChange, locked });
  return (
    <Context.Provider value={{ close: state.close, setLocked }}>
      <BaseAlertDialog.Root open={state.open} onOpenChange={(next) => state.request(next)}>
        {children}
      </BaseAlertDialog.Root>
    </Context.Provider>
  );
}

/** The button that opens the alert dialog. Pass your own with `render`. */
export const AlertDialogTrigger = BaseAlertDialog.Trigger;
export type AlertDialogTriggerProps = BaseAlertDialog.Trigger.Props;

export type AlertDialogTone = "danger" | "warning" | "default";

export interface AlertDialogContentProps {
  /** A question in Title Case that names the action: "Delete 12 Pay Stubs?" */
  title: ReactNode;
  /** What will happen, in full sentences: what is lost, who is affected, whether it can be undone. */
  description?: ReactNode;
  /** Anything else to show, such as a list of what will be deleted. */
  children?: ReactNode;
  /** Names the action, never "OK" or "Yes": "Delete Pay Stubs". */
  actionLabel: string;
  /** @default "Cancel" */
  cancelLabel?: string;
  /**
   * `danger` for actions that delete or cannot be undone (red button, focus starts on
   * Cancel), `warning` for risky ones, `default` for plain questions. @default "danger"
   */
  tone?: AlertDialogTone;
  /** Runs on the action. Return a promise to show a spinner and keep the dialog open until it settles. */
  onAction?: () => unknown;
  /** Runs when the person cancels or presses Escape. */
  onCancel?: () => void;
  /**
   * For the riskiest actions: the person must type this text, such as the record's name,
   * before the action button works.
   */
  confirmText?: string;
  /**
   * What Escape does: `cancel` (the safe choice, the default) or `action`, for questions
   * where pressing any key means "yes", such as Are You Still There?
   */
  escapeAction?: "cancel" | "action";
  className?: string;
}

const inputBox = inputBoxStyles({ size: "md" });

const toneIcon = {
  danger: <Icon icon={WarningOctagon} size="md" weight="fill" className="text-modal-danger-icon" />,
  warning: <Icon icon={Warning} size="md" weight="fill" className="text-modal-warning-icon" />,
  default: null,
};

/**
 * Asks the person to confirm something important before it happens. The action button says
 * exactly what it does, the description says what will be lost, and Cancel is always safe.
 */
export function AlertDialogContent({
  title,
  description,
  children,
  actionLabel,
  cancelLabel,
  tone = "danger",
  onAction,
  onCancel,
  confirmText,
  escapeAction = "cancel",
  className,
}: AlertDialogContentProps): ReactElement {
  const words = useWords("alertDialog", alertDialogWords);
  const ctx = useContext(Context);
  const [pending, setPending] = useState(false);
  const [typed, setTyped] = useState("");
  const cancelRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const blocked = confirmText !== undefined && typed.trim() !== confirmText;

  useEffect(() => ctx?.setLocked(pending), [ctx, pending]);

  const act = async () => {
    if (blocked) return;
    const result = onAction?.();
    if (result instanceof Promise) {
      setPending(true);
      try {
        await result;
      } finally {
        setPending(false);
      }
    }
    ctx?.close();
  };

  return (
    <BaseAlertDialog.Portal>
      <BaseAlertDialog.Backdrop className={cn(scrim, layer.dialog)} />
      <BaseAlertDialog.Viewport className={cn(modalViewport, layer.dialog)}>
        <BaseAlertDialog.Popup
          initialFocus={confirmText ? inputRef : tone === "danger" ? cancelRef : true}
          finalFocus={true}
          style={springStyle(smooth)}
          className={cn(modalSurface, "max-w-[28rem]", modalMotion, className)}
          onKeyDownCapture={(event) => {
            if (event.key !== "Escape") return;
            if (escapeAction === "action") {
              event.preventDefault();
              event.stopPropagation();
              void act();
            } else if (!pending) onCancel?.();
          }}
        >
          <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-6 pt-5 pb-2">
            <div className="flex items-start gap-3">
              {toneIcon[tone] && (
                <span className={cn(modalTitle, "flex h-lh shrink-0 items-center")}>
                  {toneIcon[tone]}
                </span>
              )}
              <BaseAlertDialog.Title className={modalTitle}>{title}</BaseAlertDialog.Title>
            </div>
            {description && (
              <BaseAlertDialog.Description className={modalDescription}>
                {description}
              </BaseAlertDialog.Description>
            )}
            {children}
            {confirmText !== undefined && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor={inputId} className="type-label-02 text-field-label">
                  {withNode(
                    words.typeToConfirm,
                    <strong className="font-semibold">{confirmText}</strong>,
                  )}
                </label>
                <div className={inputBox.box()}>
                  <input
                    id={inputId}
                    ref={inputRef}
                    value={typed}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(event) => setTyped(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void act();
                      }
                    }}
                    className={inputBox.input()}
                  />
                </div>
              </div>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2 px-6 pt-3 pb-5">
            <BaseAlertDialog.Close
              ref={cancelRef}
              disabled={pending}
              render={<Button variant="secondary" />}
              onClick={() => onCancel?.()}
            >
              {cancelLabel ?? words.cancel}
            </BaseAlertDialog.Close>
            <Button
              variant={tone === "danger" ? "danger" : "primary"}
              loading={pending}
              disabled={blocked}
              onClick={act}
            >
              {actionLabel}
            </Button>
          </div>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Viewport>
    </BaseAlertDialog.Portal>
  );
}

export interface ConfirmOptions
  extends Omit<
    AlertDialogContentProps,
    "onAction" | "onCancel" | "className" | "children" | "escapeAction"
  > {
  /** Extra content under the description. */
  children?: ReactNode;
}

type Request = ConfirmOptions & { resolve: (value: boolean) => void; key: number };
let showConfirm: ((request: Request) => void) | null = null;
let nextKey = 0;

/**
 * Asks a question in an Alert Dialog and resolves to true when the person confirms, false
 * when they cancel. Needs one `<ConfirmHost />` near the root of the app.
 *
 *     if (await confirm({ title: "Delete 12 Pay Stubs?", actionLabel: "Delete Pay Stubs" })) { … }
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!showConfirm) {
      throw new Error("confirm() needs <ConfirmHost /> once near the root of the app.");
    }
    nextKey += 1;
    showConfirm({ ...options, resolve, key: nextKey });
  });
}

/** Shows the dialogs that `confirm()` asks for. Put it once near the root of the app. */
export function ConfirmHost(): ReactElement | null {
  const [request, setRequest] = useState<Request | null>(null);
  const [open, setOpen] = useState(false);
  const settled = useRef(false);

  useEffect(() => {
    showConfirm = (next) => {
      settled.current = false;
      setRequest(next);
      setOpen(true);
    };
    return () => {
      showConfirm = null;
    };
  }, []);

  if (!request) return null;
  const { resolve, key, children, ...content } = request;
  const settle = (value: boolean) => {
    if (settled.current) return;
    settled.current = true;
    resolve(value);
  };
  return (
    <AlertDialog
      key={key}
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          settle(false);
          setOpen(false);
        }
      }}
    >
      <AlertDialogContent {...content} onAction={() => settle(true)} onCancel={() => settle(false)}>
        {children}
      </AlertDialogContent>
    </AlertDialog>
  );
}
