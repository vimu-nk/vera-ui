import { CaretDown, CaretRight, Check, X } from "@phosphor-icons/react";
import {
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { bouncy } from "../lib/motion";
import { useStored } from "../lib/stored";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { RollingNumber } from "../rolling-number/rolling-number";
import { setupChecklistWords } from "./words";

export interface SetupTask {
  id: string;
  /** What to do, in Title Case: "Add Your First Employees". */
  title: string;
  /** Why it is worth doing, in a sentence or two. */
  description?: ReactNode;
  /** Your app knows when it is done. People never check it themselves. */
  done: boolean;
  /** "3 min". */
  time?: string;
  /** People can do without it. It does not count toward the total. */
  optional?: boolean;
  /** The button that starts it. */
  action?: { label: string; onClick?: () => void; href?: string };
  /** A quieter way, such as a guide or a video. */
  help?: ReactNode;
}

export interface SetupChecklistProps {
  /** In Title Case: "Set Up Lansdowne Traders". */
  title: string;
  /** What there is to do, in the order people should do it. */
  tasks: readonly SetupTask[];
  /** Folded away to one line that still says what is next. */
  folded?: boolean;
  /** Called when people fold the list away or open it again. */
  onFoldedChange?: (folded: boolean) => void;
  /** Remembers on this device whether it is folded. */
  storageKey?: string;
  /** Shows a button that puts it away for good. Offered once everything is done. */
  onFinish?: () => void;
  /** @default 2 */
  headingLevel?: 2 | 3;
  className?: string;
}

/**
 * The first steps for a new company or a new person. One task is open at a time, so there is
 * always one clear thing to do next, and a done one checks itself. People can fold it away to a
 * single line and bring it back whenever they want.
 */
export function SetupChecklist({
  title,
  tasks,
  folded: given,
  onFoldedChange,
  storageKey,
  onFinish,
  headingLevel = 2,
  className,
}: SetupChecklistProps): ReactElement {
  const words = useWords("setupChecklist", setupChecklistWords);
  const [own, setOwn] = useStored(storageKey, false);
  const folded = given ?? own;
  const fold = (next: boolean) => {
    if (given === undefined) setOwn(next);
    onFoldedChange?.(next);
  };
  const needed = tasks.filter((task) => !task.optional);
  const done = needed.filter((task) => task.done).length;
  const complete = done === needed.length;
  const next = needed.find((task) => !task.done) ?? tasks.find((task) => !task.done);
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);
  const open = chosen === undefined ? next?.id : chosen;
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;

  // When a task gets done, the next one opens by itself.
  const before = useRef(tasks);
  useEffect(() => {
    const fresh = tasks.find(
      (task) => task.done && before.current.some((old) => old.id === task.id && !old.done),
    );
    before.current = tasks;
    if (!fresh) return;
    setChosen(undefined);
    announce(words.finished(fresh.title, done, needed.length));
  }, [tasks, done, needed.length, words]);

  const track = (
    <div aria-hidden="true" className="flex gap-1">
      {needed.map((task, index) => (
        <span
          key={task.id}
          className="h-1 min-w-2 flex-1 overflow-hidden rounded-full bg-checklist-track"
        >
          <span
            style={{ scale: index < done ? "1 1" : "0 1" }}
            className={cn(
              "block h-full origin-left rounded-full transition-[scale,background-color] duration-slow-01 ease-productive-standard rtl:origin-right reduced-motion:transition-none",
              complete ? "bg-checklist-fill-done" : "bg-checklist-fill",
            )}
          />
        </span>
      ))}
    </div>
  );
  const progress = words.progress(done, needed.length);

  if (folded)
    return (
      <section
        aria-labelledby={titleId}
        className={cn(
          "w-full max-w-md rounded-checklist border border-checklist-border bg-checklist-background",
          className,
        )}
      >
        <button
          type="button"
          aria-expanded={false}
          onClick={() => fold(false)}
          className="flex w-full cursor-pointer items-center gap-3 rounded-checklist px-4 py-2.5 text-start outline-none transition-colors duration-fast-02 hover:bg-checklist-background-hover focus-visible:outline-2 focus-visible:outline-focus"
        >
          <Ring share={needed.length === 0 ? 1 : done / needed.length} complete={complete} />
          <span className="min-w-0 flex-1">
            <span
              id={titleId}
              className="block truncate type-body-compact-01 font-medium text-checklist-title"
            >
              {title}
            </span>
            <span className="block truncate type-helper-01 text-checklist-text">
              {next ? words.next(progress, next.title) : words.everythingDone}
            </span>
          </span>
          <Icon icon={CaretDown} size="sm" className="shrink-0 text-checklist-mark" />
        </button>
      </section>
    );

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "w-full max-w-xl rounded-checklist border border-checklist-border bg-checklist-background",
        className,
      )}
    >
      <div className="flex flex-col gap-3 px-4 pt-3.5 pb-3">
        <div className="flex items-center gap-3">
          <Heading id={titleId} className="m-0 min-w-0 flex-1 type-heading-02 text-checklist-title">
            {title}
          </Heading>
          <span className="shrink-0 type-body-compact-01 text-checklist-text tabular-nums">
            {withNode(
              (slot) => words.progress(slot, needed.length),
              <RollingNumber value={done} />,
            )}
          </span>
          <IconButton
            icon={CaretDown}
            label={words.foldAway}
            size="sm"
            aria-expanded
            onClick={() => fold(true)}
            className="[&_svg]:rotate-180"
          />
        </div>
        {track}
      </div>
      <ul className="m-0 list-none p-0">
        {tasks.map((task) => (
          <Task
            key={task.id}
            task={task}
            open={open === task.id}
            onOpen={() => setChosen(open === task.id ? null : task.id)}
          />
        ))}
      </ul>
      {complete && (
        <div className="flex animate-enter items-center gap-3 border-t border-checklist-divider px-4 py-3 reduced-motion:animate-none">
          <p className="m-0 min-w-0 flex-1 type-body-compact-01 text-checklist-title">
            {words.allSet}
          </p>
          {onFinish && (
            <Button size="sm" variant="secondary" onClick={onFinish} startIcon={<Icon icon={X} />}>
              {words.closeForGood}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

function Task({
  task,
  open,
  onOpen,
}: {
  task: SetupTask;
  open: boolean;
  onOpen: () => void;
}): ReactElement {
  const words = useWords("setupChecklist", setupChecklistWords);
  const bodyId = useId();
  return (
    <li className="border-t border-checklist-divider">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={onOpen}
        className="group flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-2 text-start outline-none transition-colors duration-fast-02 hover:bg-checklist-background-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
      >
        <span
          aria-hidden="true"
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-moderate-01",
            task.done
              ? "border-checklist-mark-done bg-checklist-mark-done text-checklist-mark-tick"
              : open
                ? "border-checklist-fill"
                : "border-checklist-mark",
          )}
        >
          {task.done && (
            <Icon
              icon={Check}
              size={12}
              weight="bold"
              className="animate-pop reduced-motion:animate-none"
            />
          )}
        </span>
        <span
          className={cn(
            "min-w-0 flex-1 type-body-compact-01",
            task.done ? "text-checklist-done" : "font-medium text-checklist-title",
          )}
        >
          {task.title}
          {task.done && <span className="sr-only">, {words.isDone}</span>}
        </span>
        {!task.done && (task.optional || task.time) && (
          <span className="shrink-0 type-helper-01 text-checklist-text">
            {task.optional ? words.optional : task.time}
          </span>
        )}
        <Icon
          icon={CaretRight}
          size={12}
          weight="bold"
          className={cn(
            "shrink-0 text-checklist-mark transition-[rotate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
            open && "rotate-90",
          )}
        />
      </button>
      <div
        id={bodyId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-moderate-02 ease-productive-standard reduced-motion:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-3 ps-12 pe-4 pt-0.5 pb-4">
            {task.description && (
              <div className="type-body-compact-01 text-checklist-text">{task.description}</div>
            )}
            {(task.action || task.help) && (
              <div className="flex flex-wrap items-center gap-3">
                {task.action && (
                  <Button
                    size="sm"
                    variant={task.done ? "secondary" : "primary"}
                    href={task.action.href}
                    onClick={task.action.onClick}
                  >
                    {task.action.label}
                  </Button>
                )}
                {task.help}
              </div>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

/** How far it is, in a circle as small as an icon. */
function Ring({ share, complete }: { share: number; complete: boolean }): ReactElement {
  const around = 2 * Math.PI * 9;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 -rotate-90 fill-none">
      <circle cx="12" cy="12" r="9" strokeWidth="3" className="stroke-checklist-track" />
      <circle
        cx="12"
        cy="12"
        r="9"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${share * around} ${around}`}
        style={{ transitionTimingFunction: bouncy.easing } as CSSProperties}
        className={cn(
          "transition-[stroke-dasharray] duration-slow-01 reduced-motion:transition-none",
          share === 0 && "opacity-0",
          complete ? "stroke-checklist-fill-done" : "stroke-checklist-fill",
        )}
      />
    </svg>
  );
}
