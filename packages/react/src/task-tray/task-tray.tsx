import {
  ArrowClockwise,
  CaretDown,
  CaretUp,
  CheckCircle,
  Clock,
  MinusCircle,
  XCircle,
} from "@phosphor-icons/react";
import {
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { CloseButton, IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { taskTrayWords } from "./words";

export type TaskStatus = "queued" | "running" | "done" | "failed" | "canceled";

export interface BackgroundTask {
  id: string;
  /** What runs, in Title Case: "Import 2,400 Employees". */
  title: string;
  /** How far it is. */
  status: TaskStatus;
  /** 0 to 100, or null when the length is unknown. */
  progress?: number | null;
  /** A short line: "1,200 of 2,400 rows", "About 2 min left", "12 rows need fixing". */
  detail?: ReactNode;
  /** Label of the button that opens the result. @default "Open" */
  openLabel?: string;
}

export interface TaskTrayProps {
  /** Every job, with the newest first. */
  tasks: BackgroundTask[];
  /** @default "Background Tasks" */
  title?: string;
  /** Shows Cancel on running and queued tasks. */
  onCancel?: (id: string) => void;
  /** Shows Retry on failed tasks. */
  onRetry?: (id: string) => void;
  /** Shows Open on finished tasks, for example to download the export. */
  onOpen?: (id: string) => void;
  /** Shows Clear Finished, to remove done, failed and canceled tasks. */
  onClearFinished?: () => void;
  /** Shows a ✕ once nothing is running. */
  onClose?: () => void;
  /** Start folded to the header. */
  defaultCollapsed?: boolean;
  /** The corner that it sits in. @default "bottom-right" */
  position?: "bottom-right" | "bottom-left";
  /** Lift toasts above the tray so they never cover it. @default true */
  liftToasts?: boolean;
  className?: string;
}

function TaskIcon({ task }: { task: BackgroundTask }): ReactElement {
  if (task.status === "running") {
    const percent = task.progress ?? null;
    const r = 7;
    const length = 2 * Math.PI * r;
    return (
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={cn("size-5 -rotate-90", percent === null && "animate-spin")}
      >
        <circle
          cx="10"
          cy="10"
          r={r}
          fill="none"
          strokeWidth="2.5"
          className="stroke-progress-track"
        />
        <circle
          cx="10"
          cy="10"
          r={r}
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="stroke-progress-fill transition-[stroke-dashoffset] duration-moderate-02"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - (percent ?? 25) / 100)}
        />
      </svg>
    );
  }
  const [icon, color] = {
    queued: [Clock, "text-icon-secondary"],
    done: [CheckCircle, "text-task-tray-done"],
    failed: [XCircle, "text-task-tray-failed"],
    canceled: [MinusCircle, "text-icon-secondary"],
  }[task.status] as [typeof Clock, string];
  return (
    <span key={task.status} className="inline-flex animate-pop reduced-motion:animate-none">
      <Icon icon={icon} size="md" weight="fill" className={color} />
    </span>
  );
}

/** The word for each status. */
const STATUS = {
  queued: "statusQueued",
  running: "statusRunning",
  done: "statusDone",
  failed: "statusFailed",
  canceled: "statusCanceled",
} as const;

/**
 * A panel docked at the bottom of the screen listing long jobs that run in the background,
 * such as imports, payroll runs and exports. People keep working while they wait; each job
 * shows its progress and can be canceled or opened. Finishing is announced to screen readers.
 */
export function TaskTray(props: TaskTrayProps): ReactElement | null {
  if (props.tasks.length === 0) return null;
  return <TaskTrayPanel {...props} />;
}

function TaskTrayPanel({
  tasks,
  title,
  onCancel,
  onRetry,
  onOpen,
  onClearFinished,
  onClose,
  defaultCollapsed = false,
  position = "bottom-right",
  liftToasts = true,
  className,
}: TaskTrayProps): ReactElement {
  const words = useWords("taskTray", taskTrayWords);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const tray = useRef<HTMLElement>(null);
  const listId = useId();
  const headingId = useId();

  const running = tasks.filter((t) => t.status === "running" || t.status === "queued");
  const finished = tasks.length - running.length;
  const determinate = running.filter((t) => typeof t.progress === "number");
  const overall =
    determinate.length > 0
      ? Math.round(determinate.reduce((sum, t) => sum + (t.progress ?? 0), 0) / determinate.length)
      : null;
  const summary =
    running.length > 0
      ? words.running(running.length, overall === null ? undefined : `${overall}%`)
      : words.finished(finished);

  // Announce tasks that finish or fail, once each.
  const seen = useRef(new Map<string, TaskStatus>());
  useEffect(() => {
    for (const task of tasks) {
      const before = seen.current.get(task.id);
      if (
        before &&
        before !== task.status &&
        (task.status === "done" || task.status === "failed")
      ) {
        announce(words.ended(task.title, words[STATUS[task.status]]));
      }
      seen.current.set(task.id, task.status);
    }
  }, [tasks, words]);

  // Keep toasts above the tray.
  useLayoutEffect(() => {
    const el = tray.current;
    if (!el || !liftToasts || position !== "bottom-right") return;
    const root = document.documentElement;
    const set = () => root.style.setProperty("--vera-toast-lift", `${el.offsetHeight + 12}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--vera-toast-lift");
    };
  }, [liftToasts, position]);

  return (
    <section
      ref={tray}
      aria-labelledby={headingId}
      className={cn(
        "fixed bottom-4 z-40 flex max-h-[min(28rem,70vh)] w-[calc(100vw-2rem)] flex-col overflow-hidden",
        "rounded-task-tray border border-task-tray-border bg-task-tray-background shadow-overlay",
        "animate-rise reduced-motion:animate-none md:w-96",
        position === "bottom-right" ? "right-4 md:right-6" : "left-4 md:left-6",
        className,
      )}
    >
      <header className="relative flex items-center gap-2 bg-task-tray-header py-2 pr-2 pl-4">
        <div className="min-w-0 flex-1">
          <h2 id={headingId} className="type-heading-compact-01 text-task-tray-title">
            {title ?? words.title}
          </h2>
          <p className="type-helper-01 tabular-nums text-task-tray-text" aria-live="polite">
            {summary}
          </p>
        </div>
        <IconButton
          icon={collapsed ? CaretUp : CaretDown}
          label={collapsed ? words.show : words.hide}
          size="sm"
          aria-expanded={!collapsed}
          aria-controls={listId}
          onClick={() => setCollapsed((c) => !c)}
        />
        {onClose && running.length === 0 && <CloseButton label={words.close} onClick={onClose} />}
        {collapsed && overall !== null && (
          <span className="absolute inset-x-0 bottom-0 h-0.5 bg-progress-track" aria-hidden="true">
            <span
              className="block h-full bg-progress-fill transition-[width] duration-moderate-02"
              style={{ width: `${overall}%` }}
            />
          </span>
        )}
      </header>
      <div id={listId} hidden={collapsed} className="overflow-y-auto">
        <ul className="divide-y divide-task-tray-divider border-t border-task-tray-divider">
          {tasks.map((task) => {
            const active = task.status === "running" || task.status === "queued";
            return (
              <li key={task.id} className="flex items-start gap-3 px-4 py-3">
                <span className="flex h-lh shrink-0 items-center type-body-compact-01">
                  <TaskIcon task={task} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate type-body-compact-01 font-medium text-task-tray-title">
                    {task.title}
                  </div>
                  <div className="type-helper-01 tabular-nums text-task-tray-text">
                    <span className="sr-only">{words[STATUS[task.status]]}. </span>
                    {task.detail ??
                      (task.status === "running" && typeof task.progress === "number"
                        ? `${Math.round(task.progress)}%`
                        : words[STATUS[task.status]])}
                  </div>
                  {task.status === "running" && (
                    <div
                      role="progressbar"
                      aria-label={task.title}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={task.progress ?? undefined}
                      className="mt-1.5 h-1 overflow-hidden rounded-progress bg-progress-track"
                    >
                      <div
                        className={cn(
                          "h-full rounded-progress bg-progress-fill transition-[width] duration-moderate-02",
                          typeof task.progress !== "number" && "w-2/5 animate-loading-bar",
                        )}
                        style={
                          typeof task.progress === "number"
                            ? { width: `${task.progress}%` }
                            : undefined
                        }
                      />
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {active && onCancel && (
                    <Button variant="ghost" size="sm" onClick={() => onCancel(task.id)}>
                      {words.cancel}
                      <span className="sr-only"> {task.title}</span>
                    </Button>
                  )}
                  {task.status === "failed" && onRetry && (
                    <IconButton
                      icon={ArrowClockwise}
                      label={words.retry(task.title)}
                      size="sm"
                      onClick={() => onRetry(task.id)}
                    />
                  )}
                  {task.status === "done" && onOpen && (
                    <Button variant="subtle" size="sm" onClick={() => onOpen(task.id)}>
                      {task.openLabel ?? words.open}
                      <span className="sr-only"> {task.title}</span>
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        {onClearFinished && finished > 0 && (
          <div className="flex justify-end border-t border-task-tray-divider px-2 py-1.5">
            <Button variant="ghost" size="sm" onClick={onClearFinished}>
              {words.clearFinished}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
