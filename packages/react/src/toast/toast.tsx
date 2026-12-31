import { Toast as BaseToast, type ToastManager } from "@base-ui/react/toast";
import { type ReactElement, type ReactNode, useMemo } from "react";
import { buttonStyles } from "../button/button";
import { Icon } from "../icon/icon";
import { CloseButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { Spinner } from "../lib/spinner";
import { type Tone, toneIcons } from "../lib/tones";
import { useWords } from "../lib/use-words";
import { toastWords } from "./words";

/** A toast's look: one of the six tones, or loading for a task that is still running. */
export type ToastTone = Tone | "loading";

export interface ToastAction {
  /** In Title Case: Undo, View Report. */
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** What happened, short and in Title Case: "Leave Request Sent". */
  title: ReactNode;
  /** One sentence with more detail. */
  description?: ReactNode;
  /** @default "neutral" */
  tone?: ToastTone;
  /** One action, such as Undo. A toast with an action stays until it is closed. */
  action?: ToastAction;
  /**
   * Milliseconds before it closes; 0 keeps it. Defaults to 5000, but errors, toasts with an
   * action and running tasks stay until closed, so nobody misses them.
   */
  timeout?: number;
  /** Progress from 0 to 100 for a running task, or null when the length is unknown. */
  progress?: number | null;
  /** Reuse an id to change a toast in place instead of adding another. */
  id?: string;
}

interface ToastData {
  progress?: number | null;
}

/** A handle for a toast that follows a task: Exporting… then Export Ready. */
export interface TaskToast {
  id: string;
  /** Change the text or progress while it runs. */
  update: (changes: Partial<Pick<ToastOptions, "title" | "description" | "progress">>) => void;
  /** The task worked: the spinner turns into a check mark in place. */
  done: (options: Omit<ToastOptions, "tone" | "progress" | "id">) => void;
  /** The task failed: it turns into an error that stays until closed. */
  fail: (options: Omit<ToastOptions, "tone" | "progress" | "id">) => void;
  close: () => void;
}

export interface Toaster {
  show: (options: ToastOptions) => string;
  success: (title: ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  info: (title: ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  warning: (title: ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  error: (title: ReactNode, options?: Omit<ToastOptions, "title" | "tone">) => string;
  /** Starts a toast that follows a long task and changes in place when it ends. */
  task: (options: Omit<ToastOptions, "tone">) => TaskToast;
  /** Shows loading text while a promise runs, then its result. */
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: ReactNode;
      success: ReactNode | ((value: T) => ReactNode);
      error: ReactNode | ((error: unknown) => ReactNode);
    },
  ) => Promise<T>;
  /** Closes one toast, or all of them. */
  close: (id?: string) => void;
}

type Manager = Pick<ToastManager<ToastData>, "add" | "update" | "close">;

function timeoutFor(options: ToastOptions): number {
  if (options.timeout !== undefined) return options.timeout;
  if (options.tone === "danger" || options.tone === "loading" || options.action) return 0;
  return 5000;
}

function toBase(options: ToastOptions) {
  return {
    title: options.title,
    description: options.description,
    type: options.tone ?? "neutral",
    timeout: timeoutFor(options),
    priority: options.tone === "danger" ? ("high" as const) : ("low" as const),
    actionProps: options.action
      ? { children: options.action.label, onClick: options.action.onClick }
      : undefined,
    data: { progress: options.progress },
  };
}

function buildToaster(manager: Manager): Toaster {
  const show = (options: ToastOptions) => manager.add({ id: options.id, ...toBase(options) });
  const tone =
    (t: Tone) =>
    (title: ReactNode, options?: Omit<ToastOptions, "title" | "tone">): string =>
      show({ ...options, title, tone: t });
  return {
    show,
    success: tone("success"),
    info: tone("info"),
    warning: tone("warning"),
    error: tone("danger"),
    task: (options) => {
      let current: ToastOptions = { ...options, tone: "loading" };
      const id = show(current);
      const finish = (t: Tone) => (end: Omit<ToastOptions, "tone" | "progress" | "id">) => {
        current = { ...end, tone: t };
        manager.update(id, { ...toBase(current), description: end.description ?? undefined });
      };
      return {
        id,
        update: (changes) => {
          current = { ...current, ...changes };
          manager.update(id, toBase(current));
        },
        done: finish("success"),
        fail: finish("danger"),
        close: () => manager.close(id),
      };
    },
    promise: (promise, messages) => {
      const handle = buildToaster(manager).task({ title: messages.loading, progress: null });
      promise.then(
        (value) =>
          handle.done({
            title:
              typeof messages.success === "function" ? messages.success(value) : messages.success,
          }),
        (error) =>
          handle.fail({
            title: typeof messages.error === "function" ? messages.error(error) : messages.error,
          }),
      );
      return promise;
    },
    close: (id) => manager.close(id),
  };
}

/** Shows toasts from anywhere inside a ToastProvider. */
export function useToast(): Toaster {
  const manager = BaseToast.useToastManager<ToastData>();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the manager's methods are stable
  return useMemo(() => buildToaster(manager), [manager.add]);
}

/** A toaster you can call outside React, for example from a data layer. Pass it to ToastProvider. */
export function createToaster(): Toaster & { manager: ToastManager<ToastData> } {
  const manager = BaseToast.createToastManager<ToastData>();
  return { ...buildToaster(manager), manager };
}

export interface ToastProviderProps {
  children: ReactNode;
  /** From createToaster(), to show toasts from outside React. */
  toaster?: { manager: ToastManager<ToastData> };
  /** How many show at once; older ones wait behind. @default 3 */
  limit?: number;
  className?: string;
}

const ICON_COLORS: Record<Tone, string> = {
  neutral: "text-toast-neutral-icon",
  info: "text-toast-info-icon",
  success: "text-toast-success-icon",
  warning: "text-toast-warning-icon",
  danger: "text-toast-danger-icon",
  discovery: "text-toast-discovery-icon",
};

/**
 * On phones, toasts move to the top while a window with a scrim is open: at the bottom they would
 * lie on its buttons, and an error stays until people close it. `--away` is the way the stack grows,
 * -1 for up and 1 for down.
 */
const ON_TOP =
  "[--away:-1] max-md:[body:has(.vera-scrim)_&]:[--away:1] max-md:[body:has(.vera-scrim)_&]:top-[calc(1rem+env(safe-area-inset-top,0px))] max-md:[body:has(.vera-scrim)_&]:bottom-auto";

const ROOT = [
  "max-md:[body:has(.vera-scrim)_&]:top-0 max-md:[body:has(.vera-scrim)_&]:bottom-auto max-md:[body:has(.vera-scrim)_&]:origin-top",
  "[--gap:0.5rem] [--peek:0.5rem] [--scale:calc(max(0,1-(var(--toast-index)*0.06)))] [--shrink:calc(1-var(--scale))]",
  "[--height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--offset-y:calc((var(--toast-offset-y)+var(--toast-index)*var(--gap))*var(--away)+var(--toast-swipe-movement-y))]",
  "absolute right-0 bottom-0 left-auto z-[calc(1000-var(--toast-index))] w-full origin-bottom select-none",
  "[transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)+(var(--toast-index)*var(--peek)+var(--shrink)*var(--height))*var(--away)))_scale(var(--scale))]",
  "h-(--height) data-expanded:h-(--toast-height)",
  "data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
  "data-starting-style:[transform:translateY(calc(var(--away)*-150%))] data-limited:opacity-0 data-ending-style:opacity-0",
  "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(calc(var(--away)*-150%))]",
  "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
  "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
  "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
  "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
  "rounded-toast border border-toast-border bg-toast-background shadow-overlay",
  "[transition:transform_var(--vera-duration-slow-01)_var(--vera-easing-expressive-enter),opacity_var(--vera-duration-moderate-02),height_var(--vera-duration-fast-02)]",
  "reduced-motion:[transition:opacity_var(--vera-duration-moderate-02)]",
].join(" ");

function ToastList(): ReactElement[] {
  const words = useWords("toast", toastWords);
  const { toasts } = BaseToast.useToastManager<ToastData>();
  return toasts.map((toast) => {
    const tone = (toast.type ?? "neutral") as ToastTone;
    const progress = toast.data?.progress;
    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        swipeDirection={["up", "down", "right"]}
        className={ROOT}
      >
        <BaseToast.Content className="flex items-start gap-3 overflow-hidden p-inset-md pr-2 transition-opacity duration-moderate-01 data-behind:opacity-0 data-expanded:opacity-100">
          <span
            key={tone}
            className="mt-0.5 flex h-lh shrink-0 animate-pop items-center type-heading-compact-01 reduced-motion:animate-none"
          >
            {tone === "loading" ? (
              <Spinner className="size-icon-md text-loading-spinner" />
            ) : (
              <Icon icon={toneIcons[tone]} size="md" weight="fill" className={ICON_COLORS[tone]} />
            )}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5 py-0.5">
            <BaseToast.Title className="type-heading-compact-01 text-toast-title" />
            <BaseToast.Description className="type-body-compact-01 text-toast-text empty:hidden" />
            {tone === "loading" && progress !== undefined && (
              <div
                role="progressbar"
                aria-label={words.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress ?? undefined}
                className="mt-2 h-1 overflow-hidden rounded-progress bg-progress-track"
              >
                <div
                  className={cn(
                    "h-full rounded-progress bg-progress-fill transition-[width] duration-moderate-02",
                    progress === null && "w-1/3 animate-loading-bar",
                  )}
                  style={progress === null ? undefined : { width: `${progress}%` }}
                />
              </div>
            )}
            <BaseToast.Action
              className={cn(buttonStyles({ variant: "secondary", size: "sm" }), "mt-2 self-start")}
            />
          </div>
          <BaseToast.Close render={<CloseButton label={words.dismiss} />} />
        </BaseToast.Content>
      </BaseToast.Root>
    );
  });
}

/**
 * Put once near the root of the app. Toasts sit bottom right on desktop and bottom center on
 * phones, above anything that sets `--vera-toast-lift` (the Task Tray, a bottom bar). While a
 * dialog, drawer or sheet is open on a phone they sit at the top, so its buttons stay free.
 * F6 moves keyboard focus to them and back. Hovering or focusing pauses the timer.
 */
export function ToastProvider({
  children,
  toaster,
  limit = 3,
  className,
}: ToastProviderProps): ReactElement {
  const words = useWords("toast", toastWords);
  return (
    <BaseToast.Provider toastManager={toaster?.manager} limit={limit}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport
          aria-label={words.label}
          className={cn(
            "fixed z-(--vera-z-toast) outline-none",
            "right-1/2 bottom-[calc(1rem+var(--vera-toast-lift,0px))] w-[calc(100vw-2rem)] translate-x-1/2",
            "md:right-6 md:bottom-[calc(1.5rem+var(--vera-toast-lift,0px))] md:w-[22.5rem] md:translate-x-0",
            "transition-[bottom] duration-moderate-02",
            ON_TOP,
            className,
          )}
        >
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
