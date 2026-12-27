import {
  ArrowBendUpRight,
  ArrowUUpLeft,
  CheckCircle,
  Clock,
  SkipForward,
  WarningCircle,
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
import { bouncy, prefersReducedMotion } from "../lib/motion";
import { isTyping, matchesShortcut, smooth } from "../lib/overlay";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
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

interface Outcome<Item> {
  item: Item;
  id: string;
  /** "Approved", "Passed on to Roger", "Snoozed". */
  words: string;
}

/** Where a finished card goes: off to a side, or to the back of the pile. */
type Way = "end" | "start" | "back";

const WIPE = { duration: 340, easing: "cubic-bezier(0.4, 0.14, 0.3, 1)" };
const HOLD = 150;

/** What is still to see of a card once it has gone a certain way. */
function wiped(way: Way, box: Element): string {
  if (way === "back") return "inset(100% 0 0 0)";
  const right = (way === "end") === (getComputedStyle(box).direction !== "rtl");
  return right ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
}

/** Puts a picture of the card where it is now, so the card itself can already show another item. */
function snapshot(card: HTMLElement, box: HTMLElement): HTMLElement {
  const layer = document.createElement("div");
  const picture = card.cloneNode(true) as HTMLElement;
  for (const el of picture.querySelectorAll("[id], [name]")) {
    if (!el.closest("svg")) el.removeAttribute("id");
    el.removeAttribute("name");
  }
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  const at = card.getBoundingClientRect();
  const from = box.getBoundingClientRect();
  Object.assign(layer.style, {
    position: "absolute",
    left: `${at.left - from.left}px`,
    top: `${at.top - from.top}px`,
    width: `${at.width}px`,
    height: `${at.height}px`,
    pointerEvents: "none",
    zIndex: "0",
  });
  picture.style.height = "100%";
  layer.append(picture);
  box.append(layer);
  return layer;
}

/**
 * The finished card says how it ended and is wiped away, with the next one already under it to
 * work on. Nobody waits for it, and the two are never seen through each other.
 */
function sendOff(card: HTMLElement, box: HTMLElement, way: Way, words?: string): void {
  if (!card.animate || prefersReducedMotion(card)) return;
  const layer = snapshot(card, box);
  layer.style.zIndex = "calc(var(--vera-z-raised) + 1)";
  const picture = layer.firstElementChild as HTMLElement;
  const tone =
    way === "start"
      ? "bg-lozenge-danger-bold-background text-lozenge-danger-bold-text"
      : way === "end"
        ? "bg-lozenge-success-bold-background text-lozenge-success-bold-text"
        : "bg-queue-border";
  const timing = { ...WIPE, delay: words ? HOLD : 0, fill: "both" } as const;
  if (words) {
    const mark = document.createElement("span");
    mark.textContent = words;
    mark.className = cn(
      "absolute end-4 top-0 z-1 -translate-y-1/2 rounded-tag px-2 py-0.5 type-body-compact-01 font-semibold",
      tone,
    );
    layer.append(mark);
    mark.animate([{ scale: 0.6 }, {}], { duration: bouncy.ms, easing: bouncy.easing });
    mark.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 140,
      delay: HOLD + WIPE.duration - 140,
      fill: "forwards",
    });
  }
  // A line in the color of the outcome travels with the edge.
  const end = wiped(way, box);
  const edge = document.createElement("span");
  edge.className = cn(
    "absolute rounded-full",
    way === "back" ? "inset-x-0 h-0.5" : "inset-y-0 w-0.5",
    tone,
  );
  layer.append(edge);
  const [side, from, to] =
    way === "back"
      ? (["top", "0%", "100%"] as const)
      : end === "inset(0 0 0 100%)"
        ? (["left", "0%", "calc(100% - 2px)"] as const)
        : (["left", "calc(100% - 2px)", "0%"] as const);
  edge.animate(
    [
      { [side]: from, opacity: 1 },
      { [side]: to, opacity: 1 },
    ],
    {
      ...timing,
      fill: "forwards",
    },
  );
  edge.style.opacity = "0";
  const wipe = picture.animate([{ clipPath: "inset(0)" }, { clipPath: end }], timing);
  const gone = () => layer.remove();
  wipe.onfinish = gone;
  wipe.oncancel = gone;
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
  const [failed, setFailed] = useState<{ id: string; words: string } | null>(null);
  const [startedAt] = useState(() => Date.now());
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  const waiting = useMemo(() => {
    const handled = new Set(outcomes.map((outcome) => outcome.id));
    const left = items.filter((item) => !handled.has(itemId(item)));
    const place = (item: Item) => later.indexOf(itemId(item));
    // Skipped ones come at the end, in the order they were skipped.
    return [...left].sort((a, b) => place(a) - place(b));
  }, [items, outcomes, later, itemId]);
  // The one on screen stays, also when something new arrives in front of it.
  const current = waiting.find((item) => itemId(item) === currentId) ?? waiting[0];
  const id = current === undefined ? null : itemId(current);
  const next = waiting.find((item) => itemId(item) !== id);
  const last = outcomes[outcomes.length - 1];
  const total = outcomes.length + waiting.length;

  const take = useRef(onTake);
  take.current = onTake;
  const shown = useRef<string | null>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once for each item that opens
  useLayoutEffect(() => {
    if (shown.current === id) return;
    const first = shown.current === null;
    shown.current = id;
    if (current !== undefined) take.current?.(current);
    setCurrentId(id);
    if (id === null) setEndedAt(Date.now());
    const el = card.current;
    if (first || !el) return;
    heading.current?.focus({ preventScroll: true });
    if (!el.animate || prefersReducedMotion(el)) return;
    const { way: from, height } = left.current;
    left.current = { way: "back", height: 0 };
    const { under } = returning.current;
    returning.current = {};
    if (under) {
      // One that comes back is wiped in again from where it went, over the one that was open.
      const wipe = el.animate([{ clipPath: wiped(from, el) }, { clipPath: "inset(0)" }], WIPE);
      const gone = () => under.remove();
      wipe.onfinish = gone;
      wipe.oncancel = gone;
    } else {
      // Any other comes up from the pile.
      el.animate([{ translate: "0 8px", scale: "0.97 1" }, {}], {
        duration: smooth.ms,
        easing: smooth.easing,
        delay: from === "back" ? 0 : HOLD,
        fill: "backwards",
      });
    }
    if (height > 0 && Math.abs(height - el.offsetHeight) > 4)
      el.animate(
        [
          { height: `${height}px`, overflow: "clip" },
          { height: `${el.offsetHeight}px`, overflow: "clip" },
        ],
        { duration: 280, easing: "cubic-bezier(0.2, 0, 0.38, 0.9)" },
      );
  }, [id]);
  /** How the card before this one left, and how tall it was. */
  const left = useRef<{ way: Way; height: number }>({ way: "back", height: 0 });
  /** The next card to open was finished before. Under it is a picture of the one that was open. */
  const returning = useRef<{ under?: HTMLElement }>({});
  const ways = useRef(new Map<string, Way>());
  const send = (mine: string, way: Way, words?: string) => {
    if (!card.current || !root.current) return;
    ways.current.set(mine, way);
    left.current = { way, height: card.current.offsetHeight };
    sendOff(card.current, root.current, way, words);
  };
  const comeBack = (mine: string) => {
    const el = card.current;
    if (el?.animate && root.current && !prefersReducedMotion(el))
      returning.current = { under: snapshot(el, root.current) };
    left.current = {
      way: ways.current.get(mine) ?? "end",
      height: card.current?.offsetHeight ?? 0,
    };
  };

  const finish = async (
    item: Item,
    said: string,
    run: () => void | Promise<void>,
    way: Way = "end",
  ) => {
    const mine = itemId(item);
    send(mine, way, said);
    setFailed(null);
    setOutcomes((all) => [...all, { item, id: mine, words: said }]);
    announce(words.done(itemTitle(item), said, Math.max(0, waiting.length - 1)));
    try {
      await run();
    } catch (error) {
      comeBack(mine);
      setOutcomes((all) => all.filter((outcome) => outcome.id !== mine));
      setCurrentId(mine);
      setFailed({
        id: mine,
        words: error instanceof Error && error.message ? error.message : words.failed,
      });
    }
  };
  const wayOf = (action: QueueAction<Item>): Way => (action.kind === "danger" ? "start" : "end");
  const skip = () => {
    if (id === null) return;
    send(id, "back");
    setFailed(null);
    setLater([...later.filter((each) => each !== id), id]);
    setCurrentId(next === undefined ? id : itemId(next));
  };
  const undo = async () => {
    if (!last || !onUndo) return;
    comeBack(last.id);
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
    void finish(current, action.done, () => action.onRun(current), wayOf(action));
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => runKey.current(event);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const undoLine = last && (
    <p className="m-0 flex min-w-0 items-center gap-1.5 type-body-compact-01 text-queue-text">
      <Icon icon={CheckCircle} size="sm" weight="fill" className="shrink-0 text-queue-outcome" />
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
          <div className="flex flex-col gap-4 p-5 max-md:p-4">
            <h2
              ref={heading}
              id={titleId}
              tabIndex={-1}
              className="m-0 type-heading-03 text-queue-title outline-none"
            >
              {itemTitle(current)}
            </h2>
            {failed?.id === id && (
              <p
                role="alert"
                className="m-0 flex items-start gap-1.5 type-body-compact-01 text-field-error"
              >
                <Icon icon={WarningCircle} size="sm" weight="fill" className="mt-0.5 shrink-0" />
                {failed.words}
              </p>
            )}
            {children(current)}
          </div>
          <div className="sticky bottom-(--vera-shell-bottom,0px) flex flex-wrap items-center gap-2 rounded-b-queue border-t border-queue-divider bg-queue-background px-4 py-3">
            <Button
              variant="ghost"
              onClick={skip}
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
                    void finish(current, action.done, () => action.onRun(current), wayOf(action))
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
