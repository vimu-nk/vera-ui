import {
  ArrowBendUpRight,
  ArrowUUpLeft,
  Check,
  CheckCircle,
  Clock,
  SkipForward,
  WarningCircle,
  X,
  XCircle,
} from "@phosphor-icons/react";
import {
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Avatar, type AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Icon, type IconComponent } from "../icon/icon";
import { Kbd } from "../kbd/kbd";
import { cn } from "../lib/cn";
import { prefersReducedMotion } from "../lib/motion";
import { isTyping, matchesShortcut } from "../lib/overlay";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { Lozenge } from "../lozenge/lozenge";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { RollingNumber } from "../rolling-number/rolling-number";
import { workQueueWords } from "./words";

export interface QueueAction<Item> {
  id: string;
  /** In Title Case: "Approve". */
  label: string;
  /** What it says afterward: "Approved". */
  done: string;
  icon?: IconComponent;
  /** `main` for the one people choose most. @default "other" */
  kind?: "main" | "other" | "danger";
  /** One key, such as "a", while the keyboard is in the queue. */
  shortcut?: string;
  /** The next item opens at once. When this throws, the item comes back with what went wrong. */
  onRun: (item: Item) => void | Promise<void>;
}

export interface QueuePerson {
  id: string;
  name: string;
  image?: AvatarImage;
  description?: string;
}

export interface SnoozeOption {
  id: string;
  /** In Title Case: "Tomorrow Morning". */
  label: string;
  until: Date;
}

export interface WorkQueueProps<Item> {
  /** What is waiting, in Title Case: "Leave Requests". */
  label: string;
  /** What waits, in the order to do it. New ones can arrive at any time. */
  items: readonly Item[];
  /** What tells one item from another. */
  itemId: (item: Item) => string;
  /** Says which one it is: "Nicole Parker, Vacation". */
  itemTitle: (item: Item) => string;
  /** Everything people need to decide, without opening another page. */
  children: (item: Item) => ReactNode;
  /** Two or three ways to finish an item. */
  actions: readonly QueueAction<Item>[];
  /** Runs when an item opens, to keep it for this person so nobody else does the same work. */
  onTake?: (item: Item) => void;
  /** People to pass an item on to. */
  people?: readonly QueuePerson[];
  /** Hands the item to somebody else. Needs `people`. */
  onPassOn?: (item: Item, person: QueuePerson) => void | Promise<void>;
  /** The times people can put an item off until. */
  snooze?: readonly SnoozeOption[];
  /** Puts the item off. Needs `snooze`. */
  onSnooze?: (item: Item, option: SnoozeOption) => void | Promise<void>;
  /** Takes the last step back. Leave it out when it cannot be. */
  onUndo?: (item: Item) => void | Promise<void>;
  /** Buttons on the last screen, such as Back to Dashboard. */
  finished?: ReactNode;
  className?: string;
}

type OutcomeTone = "success" | "danger" | "neutral";

interface Outcome<Item> {
  item: Item;
  id: string;
  /** "Approved", "Passed on to Roger", "Snoozed". */
  words: string;
  tone: OutcomeTone;
}

/** The status stands beside the name this long, and then the content leaves this fast. */
const SAID = 360;
const LEAVE = 110;
const ENTER = 200;

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Slides the content of the card a little to one side: `1` is toward the end of the line. */
function slide(el: HTMLElement, way: 1 | -1, leaving: boolean): void {
  if (!el.animate || prefersReducedMotion(el)) return;
  const side = way * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
  const away = { opacity: 0, translate: `${side * (leaving ? 10 : 14)}px 0` };
  const here = { opacity: 1, translate: "0 0" };
  el.animate(leaving ? [here, away] : [away, here], {
    duration: leaving ? LEAVE : ENTER,
    easing: leaving ? "cubic-bezier(0.2, 0, 1, 0.9)" : "cubic-bezier(0, 0, 0.38, 0.9)",
    // It stays away until the next one is drawn.
    fill: leaving ? "forwards" : "none",
  });
}

/**
 * Work that waits in line, one thing at a time. People decide, the next one slides up, and the
 * count goes down until it says All Done. Nobody has to go back to a list between two items.
 * They can also skip one, pass it on, or see it again later.
 */
export function WorkQueue<Item>({
  label,
  items,
  itemId,
  itemTitle,
  children,
  actions,
  onTake,
  people,
  onPassOn,
  snooze,
  onSnooze,
  onUndo,
  finished,
  className,
}: WorkQueueProps<Item>): ReactElement {
  const words = useWords("workQueue", workQueueWords);
  const [outcomes, setOutcomes] = useState<readonly Outcome<Item>[]>([]);
  const [later, setLater] = useState<readonly string[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  /** What was just decided, while its status stands beside the name. */
  const [answer, setAnswer] = useState<(Outcome<Item> & { waiting: readonly Item[] }) | null>(null);
  const [failed, setFailed] = useState<{ id: string; words: string } | null>(null);
  const [startedAt] = useState(() => Date.now());
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  const line = useMemo(() => {
    const handled = new Set(outcomes.map((outcome) => outcome.id));
    const left = items.filter((item) => !handled.has(itemId(item)));
    const place = (item: Item) => later.indexOf(itemId(item));
    // Skipped ones come at the end, in the order they were skipped.
    return [...left].sort((a, b) => place(a) - place(b));
  }, [items, outcomes, later, itemId]);
  const waiting = answer?.waiting ?? line;
  // The one on screen stays, also when something new arrives in front of it.
  const current = waiting.find((item) => itemId(item) === currentId) ?? waiting[0];
  const id = current === undefined ? null : itemId(current);
  const next = waiting.find((item) => itemId(item) !== id);
  const last = outcomes[outcomes.length - 1];
  const total = outcomes.length + waiting.length;

  const take = useRef(onTake);
  take.current = onTake;
  const shown = useRef<string | null>(null);
  /** The next item comes from the end of the line, and one that comes back from its start. */
  const from = useRef<1 | -1>(1);
  const height = useRef(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once for each item that opens
  useLayoutEffect(() => {
    if (shown.current === id) return;
    const first = shown.current === null;
    shown.current = id;
    if (current !== undefined) take.current?.(current);
    setCurrentId(id);
    if (id === null) setEndedAt(Date.now());
    const way = from.current;
    from.current = 1;
    const el = card.current;
    if (first || !el || !content.current) return;
    heading.current?.focus({ preventScroll: true });
    for (const each of content.current.getAnimations?.() ?? []) each.cancel();
    slide(content.current, way, false);
    if (!el.animate || prefersReducedMotion(el)) return;
    if (height.current > 0 && Math.abs(height.current - el.offsetHeight) > 4)
      el.animate(
        [
          { height: `${height.current}px`, overflow: "clip" },
          { height: `${el.offsetHeight}px`, overflow: "clip" },
        ],
        { duration: ENTER, easing: "cubic-bezier(0.2, 0, 0.38, 0.9)" },
      );
  }, [id]);
  /** Remembers how tall the card is, so it can grow or shrink to the next one. */
  const measure = () => {
    height.current = card.current?.offsetHeight ?? 0;
  };
  /** True while an answer is shown. A second press would decide on something nobody has seen. */
  const busy = useRef(false);
  const leave = async () => {
    measure();
    if (content.current) slide(content.current, -1, true);
    await wait(LEAVE);
  };

  const finish = async (
    item: Item,
    said: string,
    run: () => void | Promise<void>,
    tone: OutcomeTone = "neutral",
  ) => {
    if (busy.current) return;
    busy.current = true;
    const mine = itemId(item);
    const outcome = { item, id: mine, words: said, tone };
    setFailed(null);
    // The app may take the item out of `items` at once, so the line stands still for this moment.
    setAnswer({ ...outcome, waiting });
    announce(words.done(itemTitle(item), said, Math.max(0, waiting.length - 1)));
    const result = { problem: "" };
    const saving = (async () => run())().catch((error: unknown) => {
      result.problem = error instanceof Error && error.message ? error.message : words.failed;
    });
    await wait(SAID);
    const goes = result.problem === "";
    if (goes) {
      await leave();
      setOutcomes((all) => [...all, outcome]);
    }
    setAnswer(null);
    busy.current = false;
    await saving;
    if (result.problem === "") return;
    if (goes) {
      measure();
      from.current = -1;
      setOutcomes((all) => all.filter((each) => each.id !== mine));
      setCurrentId(mine);
    }
    setFailed({ id: mine, words: result.problem });
  };
  const toneOf = (action: QueueAction<Item>): OutcomeTone =>
    action.kind === "danger" ? "danger" : action.kind === "main" ? "success" : "neutral";
  const skip = async () => {
    if (id === null || busy.current) return;
    busy.current = true;
    await leave();
    busy.current = false;
    setFailed(null);
    setLater([...later.filter((each) => each !== id), id]);
    setCurrentId(next === undefined ? id : itemId(next));
  };
  const undo = async () => {
    if (!last || !onUndo || busy.current) return;
    measure();
    from.current = -1;
    setOutcomes(outcomes.slice(0, -1));
    setCurrentId(last.id);
    setEndedAt(null);
    announce(words.isBack(itemTitle(last.item)));
    try {
      await onUndo(last.item);
    } catch {
      setOutcomes(outcomes);
      announce(words.undoFailed, "assertive");
    }
  };

  const runKey = useRef<(event: KeyboardEvent) => void>(() => {});
  runKey.current = (event) => {
    if (event.defaultPrevented || event.repeat || isTyping(event) || current === undefined) return;
    // One key alone only works while people are in the queue, so it never surprises anyone.
    if (!root.current?.contains(event.target as Node)) return;
    const action = actions.find((each) => each.shortcut && matchesShortcut(event, [each.shortcut]));
    if (!action) return;
    event.preventDefault();
    void finish(current, action.done, () => action.onRun(current), toneOf(action));
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => runKey.current(event);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const undoLine = last && (
    <p className="m-0 flex min-w-0 items-center gap-1.5 type-body-compact-01 text-queue-text">
      <Icon
        icon={last.tone === "danger" ? XCircle : CheckCircle}
        size="sm"
        weight="fill"
        className={cn(
          "shrink-0",
          last.tone === "success" && "text-queue-outcome",
          last.tone === "danger" && "text-lozenge-danger-text",
        )}
      />
      <span className="min-w-0 truncate">
        {itemTitle(last.item)}: {last.words}
      </span>
      {onUndo && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => void undo()}
          startIcon={<Icon icon={ArrowUUpLeft} />}
        >
          {words.undo}
        </Button>
      )}
    </p>
  );

  if (current === undefined) {
    const minutes = Math.round(((endedAt ?? startedAt) - startedAt) / 60_000);
    const counts = new Map<string, number>();
    for (const { words: said } of outcomes) counts.set(said, (counts.get(said) ?? 0) + 1);
    return (
      <section
        ref={root}
        aria-label={label}
        className={cn("relative flex flex-col items-center", className)}
      >
        <EmptyState kind="all-done" size="lg" actions={finished}>
          {outcomes.length === 0
            ? words.nothing
            : words.allDone(
                outcomes.length,
                minutes,
                [...counts].map(([said, n]) => `${n} ${said.toLowerCase()}`).join(", "),
              )}
        </EmptyState>
        {undoLine}
      </section>
    );
  }

  const main = actions.find((action) => action.kind === "main") ?? actions[0];
  const ordered = [...actions.filter((action) => action !== main), ...(main ? [main] : [])];
  return (
    <section
      ref={root}
      aria-label={label}
      className={cn("@container relative flex min-w-0 flex-col gap-4", className)}
    >
      <div className="flex flex-col gap-2">
        <div className="flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1">
          <p className="m-0 flex items-baseline gap-1.5 type-body-compact-01 text-queue-text">
            {withNode(
              (slot) => words.left(slot, label),
              <RollingNumber value={waiting.length} className="type-heading-03 text-queue-count" />,
            )}
          </p>
          <div className="ms-auto min-w-0">{undoLine}</div>
        </div>
        <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-queue-track">
          <div
            style={{ width: `${(outcomes.length / total) * 100}%` }}
            className="h-full rounded-full bg-queue-fill transition-[width] duration-slow-01 ease-productive-standard reduced-motion:transition-none"
          />
        </div>
      </div>
      <div>
        <div
          ref={card}
          className="relative z-(--vera-z-raised) rounded-queue border border-queue-border bg-queue-background"
        >
          <div ref={content} className="flex flex-col gap-4 p-5 max-md:p-4">
            <div className="flex items-start gap-2.5 type-heading-03 text-queue-title">
              <h2 ref={heading} id={titleId} tabIndex={-1} className="m-0 min-w-0 outline-none">
                {itemTitle(current)}
              </h2>
              {/* Read out by the announcement, so only drawn here. */}
              {answer && (
                <span
                  aria-hidden="true"
                  className="flex h-lh shrink-0 animate-enter items-center reduced-motion:animate-none"
                >
                  <Lozenge
                    tone={answer.tone}
                    icon={
                      answer.tone === "success" ? Check : answer.tone === "danger" ? X : undefined
                    }
                  >
                    {answer.words}
                  </Lozenge>
                </span>
              )}
            </div>
            {failed?.id === id && (
              <p
                role="alert"
                className="m-0 flex items-start gap-1.5 type-body-compact-01 text-field-error"
              >
                <Icon icon={WarningCircle} size="sm" weight="fill" className="h-lh shrink-0" />
                {failed.words}
              </p>
            )}
            {children(current)}
          </div>
          <div className="sticky bottom-(--vera-shell-bottom,0px) flex flex-wrap items-center gap-2 rounded-b-queue border-t border-queue-divider bg-queue-background px-4 py-3">
            <Button
              variant="ghost"
              onClick={() => void skip()}
              disabled={next === undefined}
              startIcon={<Icon icon={SkipForward} />}
            >
              {words.skip}
            </Button>
            {snooze && onSnooze && (
              <Menu>
                <MenuTrigger render={<Button variant="ghost" startIcon={<Icon icon={Clock} />} />}>
                  {words.snooze}
                </MenuTrigger>
                <MenuContent>
                  {snooze.map((option) => (
                    <MenuItem
                      key={option.id}
                      onClick={() =>
                        void finish(current, words.snoozed, () => onSnooze(current, option))
                      }
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </MenuContent>
              </Menu>
            )}
            {people && people.length > 0 && onPassOn && (
              <Menu>
                <MenuTrigger
                  render={<Button variant="ghost" startIcon={<Icon icon={ArrowBendUpRight} />} />}
                >
                  {words.passOn}
                </MenuTrigger>
                <MenuContent>
                  {people.map((person) => (
                    <MenuItem
                      key={person.id}
                      icon={<Avatar name={person.name} image={person.image} size="sm" decorative />}
                      onClick={() =>
                        void finish(
                          current,
                          words.passedOn(person.name.split(" ")[0] ?? person.name),
                          () => onPassOn(current, person),
                        )
                      }
                    >
                      {person.name}
                    </MenuItem>
                  ))}
                </MenuContent>
              </Menu>
            )}
            <div className="ms-auto flex flex-wrap items-center gap-2 max-md:w-full max-md:*:h-control-lg max-md:*:flex-1">
              {ordered.map((action) => (
                <Button
                  key={action.id}
                  variant={
                    action === main
                      ? "primary"
                      : action.kind === "danger"
                        ? "danger-quiet"
                        : "secondary"
                  }
                  startIcon={action.icon && <Icon icon={action.icon} />}
                  aria-keyshortcuts={action.shortcut}
                  onClick={() =>
                    void finish(current, action.done, () => action.onRun(current), toneOf(action))
                  }
                >
                  {action.label}
                  {action.shortcut && (
                    <Kbd
                      keys={[action.shortcut]}
                      tone="plain"
                      className="opacity-90 [&_kbd]:text-current! max-md:hidden pointer-coarse:hidden"
                    />
                  )}
                </Button>
              ))}
            </div>
          </div>
        </div>
        {/* The pile underneath: the edge of the next one says what it is. */}
        {next !== undefined && (
          <div className="mx-3 truncate rounded-b-queue border-x border-b border-queue-border bg-queue-under px-4 pt-1.5 pb-1.5 type-helper-01 text-queue-text">
            {words.next(itemTitle(next))}
          </div>
        )}
        {waiting.length > 2 && (
          <div
            aria-hidden="true"
            className="mx-6 h-2 rounded-b-queue border-x border-b border-queue-border bg-queue-under"
          />
        )}
      </div>
    </section>
  );
}
