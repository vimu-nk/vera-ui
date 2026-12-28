import { ArrowDown, ArrowUp, Clock, DotsThree, PushPin, PushPinSlash } from "@phosphor-icons/react";
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "../button/button";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { prefersReducedMotion } from "../lib/motion";
import { NavAnchor } from "../lib/nav-link";
import { readStored, useHydrated, useSavedState, writeStored } from "../lib/stored";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "../menu/menu";
import { navRow } from "../side-navigation/nav-list";
import { RailContext } from "../side-navigation/state";
import { Tooltip } from "../tooltip/tooltip";
import { pinnedAndRecentWords } from "./words";

/** A page or record people can pin, in a form that can be saved. */
export interface PinnedRecord {
  id: string;
  /** What people call it: "Invoice 2087", "Nicole Parker". */
  label: string;
  href: string;
  /** What sort of record it is, to choose its icon: "invoice", "employee". */
  kind?: string;
}

export interface PinnedAndRecentState {
  pinned: readonly PinnedRecord[];
  /** Newest first, without the pinned ones. */
  recent: readonly PinnedRecord[];
  isPinned: (id: string) => boolean;
  /** Pins the record, or takes it off. */
  togglePin: (record: PinnedRecord) => void;
  /** Moves a pinned record to another place in the list. */
  move: (from: number, to: number) => void;
  clearRecent: () => void;
}

interface Saved {
  pinned: PinnedRecord[];
  recent: PinnedRecord[];
}

const EMPTY: Saved = { pinned: [], recent: [] };

function read(key: string | undefined, fallback: Saved): Saved {
  return { ...fallback, ...readStored<Partial<Saved>>(key) };
}

export interface UsePinnedAndRecentOptions {
  /** Remembers both lists under this key in local storage. */
  storageKey?: string;
  /** The record people are looking at. It joins the recent list by itself. */
  current?: PinnedRecord | null;
  /** How many recent records to show. @default 5 */
  max?: number;
  /** Starting lists, for example from your server. */
  initial?: { pinned?: readonly PinnedRecord[]; recent?: readonly PinnedRecord[] };
}

/** Keeps the records people pinned and the ones they opened last. */
export function usePinnedAndRecent({
  storageKey,
  current,
  max = 5,
  initial,
}: UsePinnedAndRecentOptions = {}): PinnedAndRecentState {
  const words = useWords("pinnedAndRecent", pinnedAndRecentWords);
  const hydrated = useHydrated();
  const first = (): Saved => ({
    pinned: [...(initial?.pinned ?? [])],
    recent: [...(initial?.recent ?? [])],
  });
  const [saved, setSaved] = useSavedState<Saved>(() => read(storageKey, first()), first);

  const update = useCallback(
    (change: (before: Saved) => Saved) =>
      setSaved((before) => {
        const next = change(before);
        writeStored(storageKey, next);
        return next;
      }),
    [storageKey, setSaved],
  );

  // Another tab pinned something: keep up with it.
  useEffect(() => {
    if (!storageKey) return;
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey) setSaved(read(storageKey, EMPTY));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey, setSaved]);

  const latest = useRef(current);
  latest.current = current;
  // biome-ignore lint/correctness/useExhaustiveDependencies: a visit is a new id, not a new object
  useEffect(() => {
    const record = latest.current;
    // Not before the saved lists are here, or this visit would replace them.
    if (!record || !hydrated) return;
    update((before) => ({
      ...before,
      // Keeps some spare, so unpinning or pinning never leaves the list short.
      recent: [record, ...before.recent.filter((r) => r.id !== record.id)].slice(0, max + 10),
    }));
  }, [current?.id, current?.label, max, update, hydrated]);

  const isPinned = (id: string) => saved.pinned.some((record) => record.id === id);
  return {
    pinned: saved.pinned,
    recent: saved.recent.filter((record) => !isPinned(record.id)).slice(0, max),
    isPinned,
    togglePin: (record) => {
      const off = isPinned(record.id);
      update((before) => ({
        ...before,
        pinned: off
          ? before.pinned.filter((r) => r.id !== record.id)
          : [...before.pinned, { ...record }],
      }));
      announce(off ? words.wasUnpinned(record.label) : words.wasPinned(record.label));
    },
    move: (from, to) => {
      const record = saved.pinned[from];
      if (!record || to < 0 || to >= saved.pinned.length || from === to) return;
      update((before) => {
        const pinned = before.pinned.filter((_, index) => index !== from);
        pinned.splice(to, 0, record);
        return { ...before, pinned };
      });
      announce(words.wasMoved(record.label, to + 1, saved.pinned.length));
    },
    clearRecent: () => {
      update((before) => ({ ...before, recent: [] }));
      announce(words.wasCleared);
    },
  };
}

export interface PinButtonProps {
  record: PinnedRecord;
  /** What `usePinnedAndRecent` returned. */
  state: PinnedAndRecentState;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/** The pin beside a record's title. It fills in and drops into place when pressed. */
export function PinButton({ record, state, size = "md", className }: PinButtonProps): ReactElement {
  const words = useWords("pinnedAndRecent", pinnedAndRecentWords);
  const on = state.isPinned(record.id);
  return (
    <Tooltip content={on ? words.unpinFromNavigation : words.pinToNavigation}>
      <Button
        variant="ghost"
        size={size}
        iconOnly
        aria-label={words.pinRecord(record.label)}
        aria-pressed={on}
        onClick={() => state.togglePin(record)}
        className={cn(on && "[&_svg]:text-side-nav-icon-selected", className)}
      >
        <span
          key={String(on)}
          className={cn("flex", on && "animate-pop reduced-motion:animate-none")}
        >
          <Icon icon={PushPin} weight={on ? "fill" : "regular"} />
        </span>
      </Button>
    </Tooltip>
  );
}

export interface PinnedAndRecentProps {
  /** What `usePinnedAndRecent` returned. */
  state: PinnedAndRecentState;
  /** The `id` of the record on screen. */
  current?: string | null;
  /** An icon for each `kind` of record. */
  icons?: Readonly<Record<string, IconComponent>>;
  /** @default "Pinned" */
  pinnedLabel?: string;
  /** @default "Recent" */
  recentLabel?: string;
  className?: string;
}

/**
 * Two short lists in the Side Navigation: what people pinned, in their own order, and what they
 * opened last. Pinned rows move by dragging, with Alt and the arrow keys, or from their menu.
 */
export function PinnedAndRecent({
  state,
  current,
  icons = {},
  pinnedLabel: ownPinned,
  recentLabel: ownRecent,
  className,
}: PinnedAndRecentProps): ReactElement | null {
  const words = useWords("pinnedAndRecent", pinnedAndRecentWords);
  const pinnedLabel = ownPinned ?? words.pinned;
  const recentLabel = ownRecent ?? words.recent;
  const rail = useContext(RailContext);
  const { pinned, recent } = state;
  if (!pinned.length && !recent.length) return null;

  const iconFor = (record: PinnedRecord, fallback: IconComponent) =>
    icons[record.kind ?? ""] ?? fallback;

  if (rail) {
    const styles = navRow({ rail: true });
    return (
      <div className={cn(styles.row(), className)}>
        <Menu>
          <Tooltip content={words.both(pinnedLabel, recentLabel)} side="right">
            <MenuTrigger render={<button type="button" />} className={styles.link()}>
              <Icon icon={PushPin} size="sm" className={styles.icon()} />
              <span className={styles.label()}>{words.both(pinnedLabel, recentLabel)}</span>
            </MenuTrigger>
          </Tooltip>
          <MenuContent side="right" align="start" sideOffset={12} sheetOnPhone={false}>
            {[
              { label: pinnedLabel, list: pinned, icon: PushPin },
              { label: recentLabel, list: recent, icon: Clock },
            ]
              .filter((group) => group.list.length)
              .map((group) => (
                <MenuGroup key={group.label}>
                  <MenuGroupLabel>{group.label}</MenuGroupLabel>
                  {group.list.map((record) => (
                    <MenuLinkItem
                      key={record.id}
                      render={<NavAnchor />}
                      href={record.href}
                      icon={<Icon icon={iconFor(record, group.icon)} />}
                    >
                      {record.label}
                    </MenuLinkItem>
                  ))}
                </MenuGroup>
              ))}
          </MenuContent>
        </Menu>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {pinned.length > 0 && (
        <PinnedList
          label={pinnedLabel}
          state={state}
          current={current}
          iconFor={(record) => iconFor(record, PushPin)}
        />
      )}
      {recent.length > 0 && (
        <section aria-label={recentLabel}>
          <ListHeading label={recentLabel}>
            <button
              type="button"
              onClick={state.clearRecent}
              className={cn(
                "cursor-pointer rounded-side-nav px-1 type-label-01 text-side-nav-text-muted opacity-0 transition-opacity outline-none",
                "hover:text-side-nav-text focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-focus",
                "group-hover/list:opacity-100 pointer-coarse:opacity-100",
              )}
            >
              {words.clear}
            </button>
          </ListHeading>
          <ul className="flex flex-col gap-0.5">
            {recent.map((record) => (
              <li key={record.id}>
                <RecordRow
                  record={record}
                  icon={iconFor(record, Clock)}
                  current={record.id === current}
                >
                  <Tooltip content={words.pin} side="right">
                    <button
                      type="button"
                      aria-label={words.pinRecord(record.label)}
                      onClick={() => state.togglePin(record)}
                      className={rowButton}
                    >
                      <Icon icon={PushPin} size="sm" />
                    </button>
                  </Tooltip>
                </RecordRow>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

const rowButton = navRow().button({
  class:
    "opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-[popup-open]:opacity-100 pointer-coarse:opacity-100",
});

function ListHeading({ label, children }: { label: string; children?: ReactElement }) {
  return (
    <div className="group/list flex h-7 items-center justify-between px-2 type-label-01 text-side-nav-section-label">
      <span aria-hidden="true">{label}</span>
      {children}
    </div>
  );
}

function RecordRow({
  record,
  icon,
  current,
  children,
  onKeyDown,
}: {
  record: PinnedRecord;
  icon: IconComponent;
  current: boolean;
  children?: ReactElement;
  onKeyDown?: (event: KeyboardEvent) => void;
}) {
  const styles = navRow();
  return (
    <div className={styles.row()}>
      <NavAnchor
        href={record.href}
        data-row-link=""
        draggable={false}
        aria-current={current ? "page" : undefined}
        className={styles.link({ class: current ? "font-medium" : undefined })}
        onKeyDown={onKeyDown}
      >
        <Icon icon={icon} size="sm" className={styles.icon()} />
        <span className={styles.label()}>{record.label}</span>
      </NavAnchor>
      <span className={styles.end()}>{children}</span>
    </div>
  );
}

interface Drag {
  from: number;
  to: number;
  offset: number;
  step: number;
}

function PinnedList({
  label,
  state,
  current,
  iconFor,
}: {
  label: string;
  state: PinnedAndRecentState;
  current?: string | null;
  iconFor: (record: PinnedRecord) => IconComponent;
}) {
  const words = useWords("pinnedAndRecent", pinnedAndRecentWords);
  const { pinned, move } = state;
  const list = useRef<HTMLUListElement>(null);
  const tops = useRef(new Map<string, number>());
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragged = useRef(false);
  const order = pinned.map((record) => record.id).join("\n");

  // Rows glide to their new places when moved with the keyboard or the menu.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the order changes
  useLayoutEffect(() => {
    const rows = [...(list.current?.children ?? [])] as HTMLElement[];
    const still = prefersReducedMotion(list.current);
    for (const row of rows) {
      const id = row.dataset.record ?? "";
      const before = tops.current.get(id);
      const now = row.offsetTop;
      if (before !== undefined && before !== now && !still && !dragged.current && row.animate) {
        row.animate([{ translate: `0 ${before - now}px` }, { translate: "0 0" }], {
          duration: 240,
          easing: "cubic-bezier(0.2, 0, 0, 1)",
        });
      }
      tops.current.set(id, now);
    }
    dragged.current = false;
  }, [order]);

  const startDrag = (event: PointerEvent<HTMLLIElement>, from: number) => {
    // On touch screens a finger scrolls the list, so moving is in the row's menu.
    if (event.pointerType === "touch" || event.button !== 0 || pinned.length < 2) return;
    if ((event.target as HTMLElement).closest("button")) return;
    const row = event.currentTarget;
    const startY = event.clientY;
    const step = row.offsetHeight + 2;
    let latest: Drag | null = null;
    const onMove = (e: globalThis.PointerEvent) => {
      const raw = e.clientY - startY;
      if (!latest && Math.abs(raw) < 4) return;
      const offset = Math.min(Math.max(raw, -from * step), (pinned.length - 1 - from) * step);
      latest = { from, to: from + Math.round(offset / step), offset, step };
      setDrag(latest);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (latest) {
        // The click that ends a drag must not open the record.
        window.addEventListener(
          "click",
          (e) => {
            e.preventDefault();
            e.stopPropagation();
          },
          { capture: true, once: true },
        );
        dragged.current = true;
        move(latest.from, latest.to);
      }
      setDrag(null);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const offsetFor = (index: number): number => {
    if (!drag) return 0;
    if (index === drag.from) return drag.offset;
    if (index > drag.from && index <= drag.to) return -drag.step;
    if (index < drag.from && index >= drag.to) return drag.step;
    return 0;
  };

  return (
    <section aria-label={label}>
      <ListHeading label={label} />
      <ul ref={list} className="flex flex-col gap-0.5">
        {pinned.map((record, index) => (
          <li
            key={record.id}
            data-record={record.id}
            onPointerDown={(event) => startDrag(event, index)}
            style={drag ? { translate: `0 ${offsetFor(index)}px` } : undefined}
            className={cn(
              drag && index !== drag.from && "transition-[translate] duration-moderate-01",
              drag?.from === index &&
                "relative z-1 rounded-side-nav bg-side-nav-background shadow-dragged",
            )}
          >
            <RecordRow
              record={record}
              icon={iconFor(record)}
              current={record.id === current}
              onKeyDown={(event) => {
                if (!event.altKey) return;
                if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                event.preventDefault();
                move(index, index + (event.key === "ArrowUp" ? -1 : 1));
              }}
            >
              <Menu>
                <MenuTrigger
                  render={<button type="button" aria-label={words.optionsFor(record.label)} />}
                  className={rowButton}
                >
                  <Icon icon={DotsThree} size="sm" weight="bold" />
                </MenuTrigger>
                <MenuContent align="start" side="right">
                  <MenuItem
                    icon={<Icon icon={ArrowUp} />}
                    shortcut={["alt", "up"]}
                    disabled={index === 0}
                    onClick={() => move(index, index - 1)}
                  >
                    {words.moveUp}
                  </MenuItem>
                  <MenuItem
                    icon={<Icon icon={ArrowDown} />}
                    shortcut={["alt", "down"]}
                    disabled={index === pinned.length - 1}
                    onClick={() => move(index, index + 1)}
                  >
                    {words.moveDown}
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem
                    icon={<Icon icon={PushPinSlash} />}
                    onClick={() => state.togglePin(record)}
                  >
                    {words.unpin}
                  </MenuItem>
                </MenuContent>
              </Menu>
            </RecordRow>
          </li>
        ))}
      </ul>
    </section>
  );
}
