import {
  Bell,
  BellSlash,
  CaretDown,
  Check,
  Checks,
  DotsThree,
  EnvelopeSimple,
  GearSix,
} from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useId, useRef, useState } from "react";
import { AppHeaderAction } from "../app-header/app-header";
import { Avatar, type AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { useFormat } from "../formatted-value/format-provider";
import { Icon, type IconComponent } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { resolveLocale } from "../lib/locale";
import { NavAnchor } from "../lib/nav-link";
import { quietScrollbar } from "../lib/scroll-focus";
import { daysBetween, toDay, useNow } from "../lib/time";
import { type Tone, toneIcons, toneNames } from "../lib/tones";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import {
  Menu,
  MenuContent,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "../menu/menu";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { RelativeTime } from "../relative-time/relative-time";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { notificationWords } from "./words";

export interface NotificationAction {
  /** A verb first, in Title Case: "Approve". */
  label: string;
  /** Return a promise to show a spinner until it is done. */
  onClick: () => unknown;
  /** The likely one. @default false */
  primary?: boolean;
}

export interface NotificationItem {
  id: string;
  /** What happened, as a sentence: "Diana Shaw asked for 3 days of leave". */
  title: string;
  /** More about it, up to two lines. */
  description?: ReactNode;
  /** When it happened. */
  date: Date | number;
  /** Shows a dot and counts it as unread. */
  unread?: boolean;
  /** What it is about. Updates about the same record can become one entry. */
  record?: { id: string; label: string };
  /** What sort it is, so people can mute it: "Leave Requests". */
  kind?: { id: string; label: string };
  /** The person behind it. */
  actor?: { name: string; image?: AvatarImage };
  /** For a message from the system: its icon, when there is no person. */
  icon?: IconComponent;
  /** Something is wrong, or has gone well. Shown by an icon and its color. */
  tone?: Exclude<Tone, "neutral">;
  /** Where it leads. */
  href?: string;
  /** One or two things people can do right here. */
  actions?: readonly NotificationAction[];
  /** What was done, in place of the actions: "Approved". */
  outcome?: string;
}

export type NotificationGrouping = "day" | "record";

export interface NotificationPanelProps {
  /** In any order. The newest shows first. */
  items: readonly NotificationItem[];
  /** Marks these as read, or as unread again. */
  onReadChange: (ids: string[], read: boolean) => void;
  /** Called when people open one that has no `href`. It is marked as read too. */
  onOpen?: (item: NotificationItem) => void;
  /** Adds "Mute" to each one that has a `kind`. */
  onMute?: (kind: { id: string; label: string }) => void;
  /** Adds a link to the notification settings. */
  settingsHref?: string;
  /** By day, or everything about one record together. @default "day" */
  defaultGrouping?: NotificationGrouping;
  /** Called when people choose the other way to group. */
  onGroupingChange?: (grouping: NotificationGrouping) => void;
  /** Loads older ones. Shows a button after the last. */
  onLoadMore?: () => void;
  /** Older ones are on their way. */
  loadingMore?: boolean;
  /** Leaves out the "Notifications" heading, inside a panel that already has one. */
  hideTitle?: boolean;
  locale?: string;
  /** The place whose days and hours it shows: "America/New_York". */
  timeZone?: string;
  /** For tests and previews: the time to measure from. */
  now?: number;
  className?: string;
}

/**
 * What happened while people were away, newest first. They can act on a request without leaving,
 * see everything about one record as a single entry, and mute what they do not need. Use it in a
 * Notification Bell, a Side Panel, or as a page of its own.
 */
export function NotificationPanel({
  items,
  onReadChange,
  onOpen,
  onMute,
  settingsHref,
  defaultGrouping = "day",
  onGroupingChange,
  onLoadMore,
  loadingMore = false,
  hideTitle = false,
  locale,
  timeZone,
  now: fixedNow,
  className,
}: NotificationPanelProps): ReactElement {
  const words = useWords("notifications", notificationWords);
  const ticking = useNow();
  const now = fixedNow ?? ticking;
  const settings = useFormat();
  const language = resolveLocale(locale ?? settings.locale);
  const zone = timeZone ?? settings.timeZone;
  const base = useId();
  const root = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState("all");
  const [grouping, setGrouping] = useState(defaultGrouping);
  // What people read while looking at Unread stays until they come back, so nothing jumps away
  // from under the pointer.
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set());

  const unread = items.filter((item) => item.unread);
  const list = items
    .filter((item) => filter === "all" || item.unread || kept.has(item.id))
    .sort((a, b) => Number(b.date) - Number(a.date));

  const setRead = (ids: string[], read: boolean) => {
    setKept((before) => new Set([...before, ...ids]));
    onReadChange(ids, read);
  };
  const today = toDay(now, zone);
  const shared = { now: fixedNow, locale: language, timeZone: zone, setRead, onOpen, onMute };

  const nameDay = (item: NotificationItem, key: string): string => {
    const ago = daysBetween(key, today);
    if (ago === 0) return words.today;
    if (ago === 1) return words.yesterday;
    return new Intl.DateTimeFormat(language, {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: zone,
    }).format(item.date);
  };
  const days: { key: string; name: string; items: NotificationItem[] }[] = [];
  const entries: NotificationItem[][] = [];
  if (grouping === "day") {
    for (const item of list) {
      const key = toDay(item.date, zone);
      if (days.at(-1)?.key !== key) days.push({ key, name: nameDay(item, key), items: [] });
      days.at(-1)?.items.push(item);
    }
  } else {
    const byRecord = new Map<string, NotificationItem[]>();
    for (const item of list) {
      const key = item.record ? `record:${item.record.id}` : item.id;
      const group = byRecord.get(key);
      if (group) group.push(item);
      else byRecord.set(key, [item]);
    }
    entries.push(...byRecord.values());
  }

  return (
    <section ref={root} aria-label={words.title} className={cn("flex min-h-0 flex-col", className)}>
      <header className="flex shrink-0 flex-col gap-2 border-notification-divider border-b px-4 pt-3 pb-3">
        {!hideTitle && (
          <h2 className="m-0 flex h-6 items-center type-heading-compact-01 text-notification-title">
            {words.title}
          </h2>
        )}
        <div className="flex items-center gap-1">
          <SegmentedControl
            size="sm"
            aria-label={words.show}
            value={filter}
            onValueChange={(next) => {
              setFilter(next);
              setKept(new Set());
            }}
            options={[
              { value: "all", label: words.all },
              { value: "unread", label: words.unread, count: unread.length || undefined },
            ]}
          />
          <span className="flex-1" />
          <IconButton
            icon={Checks}
            label={words.markAllAsRead}
            size="sm"
            disabled={unread.length === 0}
            focusableWhenDisabled
            onClick={() => {
              setRead(
                unread.map((item) => item.id),
                true,
              );
              announce(words.allMarkedAsRead);
            }}
          />
          <Menu>
            <MenuTrigger
              render={
                <IconButton icon={DotsThree} iconWeight="bold" label={words.options} size="sm" />
              }
            />
            <MenuContent align="end">
              <MenuRadioGroup
                value={grouping}
                onValueChange={(next: NotificationGrouping) => {
                  setGrouping(next);
                  onGroupingChange?.(next);
                }}
              >
                <MenuGroupLabel>{words.groupBy}</MenuGroupLabel>
                <MenuRadioItem value="day">{words.day}</MenuRadioItem>
                <MenuRadioItem value="record">{words.record}</MenuRadioItem>
              </MenuRadioGroup>
              {settingsHref && (
                <>
                  <MenuSeparator />
                  <MenuLinkItem
                    render={<NavAnchor />}
                    href={settingsHref}
                    icon={<Icon icon={GearSix} />}
                  >
                    {words.settings}
                  </MenuLinkItem>
                </>
              )}
            </MenuContent>
          </Menu>
        </div>
      </header>
      <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", quietScrollbar)}>
        {list.length === 0 ? (
          <EmptyState
            size="sm"
            kind={filter === "unread" ? "all-done" : "first-use"}
            icon={Bell}
            title={filter === "unread" ? words.caughtUp : words.noneYet}
            headingLevel={3}
            className="py-10"
          >
            {filter === "unread" ? words.caughtUpText : words.noneYetText}
          </EmptyState>
        ) : grouping === "day" ? (
          days.map((day) => (
            <div key={day.key} className="pb-2">
              <h3
                id={`${base}-${day.key}`}
                className="m-0 px-4 pt-3 pb-1 type-label-01 font-semibold text-notification-day"
              >
                {day.name}
              </h3>
              <ul aria-labelledby={`${base}-${day.key}`} className="m-0 list-none p-0">
                {day.items.map((item) => (
                  <Entry key={item.id} items={[item]} clock={day.key !== today} {...shared} />
                ))}
              </ul>
            </div>
          ))
        ) : (
          <ul className="m-0 list-none p-0 py-2">
            {entries.map((group) => (
              <Entry
                key={group.at(-1)?.id}
                items={group as [NotificationItem, ...NotificationItem[]]}
                {...shared}
              />
            ))}
          </ul>
        )}
        {onLoadMore && list.length > 0 && (
          <div className="px-4 pt-1 pb-4">
            <Button variant="ghost" size="sm" fullWidth loading={loadingMore} onClick={onLoadMore}>
              {words.loadOlder}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

interface EntryProps {
  /** One, or all about one record with the newest first. */
  items: readonly NotificationItem[];
  /** Under a heading that names the day, so only the time is needed. */
  clock?: boolean;
  now?: number;
  locale: string;
  timeZone?: string;
  setRead: (ids: string[], read: boolean) => void;
  onOpen?: (item: NotificationItem) => void;
  onMute?: (kind: { id: string; label: string }) => void;
}

function Entry({ items, clock, now, locale, timeZone, setRead, onOpen, onMute }: EntryProps) {
  const [item, ...older] = items as [NotificationItem, ...NotificationItem[]];
  const words = useWords("notifications", notificationWords);
  const tones = useWords("tones", toneNames);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const id = useId();
  const unread = items.some((each) => each.unread);
  const ids = items.map((each) => each.id);
  const pressable = Boolean(item.href || onOpen);
  const open = () => {
    if (unread) setRead(ids, true);
    onOpen?.(item);
  };
  const heading = (
    <>
      {item.tone && <span className="sr-only">{tones[item.tone]}: </span>}
      {item.title}
      {unread && <span className="sr-only">{words.isUnread}</span>}
    </>
  );
  // The whole entry can be pressed, and its buttons sit on top.
  const press = cn(
    "text-start [font:inherit] text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-notification after:content-['']",
    "focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus",
  );
  const time = (each: NotificationItem) => (
    <RelativeTime
      date={each.date}
      format={clock ? "time" : "auto"}
      now={now}
      locale={locale}
      timeZone={timeZone}
      className="relative z-1 type-helper-01 text-notification-meta"
    />
  );

  return (
    <li
      data-unread={unread || undefined}
      className={cn(
        "group/note relative mx-1.5 flex gap-3 rounded-notification py-2.5 ps-3 pe-2 compact:py-2",
        pressable && "hover:bg-notification-background-hover",
      )}
    >
      {/* Unread: a dot in the margin and stronger words, so it never depends on color alone. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[1.4375rem] start-0.5 size-1.5 compact:top-[1.3125rem] rounded-full bg-notification-unread transition-[scale] duration-moderate-01 reduced-motion:transition-none",
          !unread && "scale-0",
        )}
      />
      <Picture item={item} />
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "m-0 pe-7 type-body-compact-01 break-words text-notification-title",
            unread && "font-semibold",
          )}
        >
          {item.href ? (
            <NavAnchor href={item.href} onClick={open} className={press}>
              {heading}
            </NavAnchor>
          ) : onOpen ? (
            <button type="button" onClick={open} className={cn(press, "cursor-pointer")}>
              {heading}
            </button>
          ) : (
            heading
          )}
        </p>
        {item.description && (
          <div className="mt-0.5 line-clamp-2 type-body-compact-01 text-notification-text">
            {item.description}
          </div>
        )}
        <p className="m-0 mt-1 flex flex-wrap items-center gap-x-1.5 type-helper-01 text-notification-meta">
          {time(item)}
          {item.record && (
            <>
              <span aria-hidden="true">·</span>
              <span className="min-w-0 truncate">{item.record.label}</span>
            </>
          )}
        </p>
        {item.outcome ? (
          <p className="m-0 mt-2 flex h-control-sm animate-enter items-center gap-1.5 type-body-compact-01 font-medium text-notification-outcome reduced-motion:animate-none">
            <Icon icon={Check} size="sm" weight="bold" />
            {item.outcome}
          </p>
        ) : (
          item.actions && (
            <div className="relative z-1 mt-2 flex w-fit flex-wrap gap-2">
              {item.actions.map((action) => (
                <Button
                  key={action.label}
                  size="sm"
                  variant={action.primary ? "primary" : "secondary"}
                  loading={busy === action.label}
                  disabled={busy !== null && busy !== action.label}
                  onClick={async () => {
                    const work = action.onClick();
                    if (work instanceof Promise) {
                      setBusy(action.label);
                      try {
                        await work;
                      } finally {
                        setBusy(null);
                      }
                    }
                    if (unread) setRead(ids, true);
                  }}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          )
        )}
        {older.length > 0 && (
          <>
            <button
              type="button"
              aria-expanded={more}
              aria-controls={id}
              onClick={() => setMore(!more)}
              className={cn(
                "relative z-1 mt-1.5 -ms-1 inline-flex h-6 cursor-pointer items-center gap-1 rounded-control px-1 type-label-01 font-medium text-link-text outline-none",
                "hover:underline focus-visible:outline-2 focus-visible:outline-focus",
              )}
            >
              {words.earlier(older.length)}
              <Icon
                icon={CaretDown}
                size={12}
                weight="bold"
                className={cn(
                  "transition-[rotate] duration-moderate-01 reduced-motion:transition-none",
                  more && "rotate-180",
                )}
              />
            </button>
            <ul
              id={id}
              hidden={!more}
              className="m-0 mt-1 list-none animate-enter border-notification-line border-s-2 p-0 ps-3 reduced-motion:animate-none"
            >
              {older.map((each) => (
                <li key={each.id} className="py-1 type-body-compact-01 text-notification-text">
                  {each.title}
                  <span className="block">{time(each)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div
        className={cn(
          "absolute top-1.5 right-1.5 z-1 opacity-0 transition-opacity duration-fast-02 pointer-coarse:opacity-100",
          "group-hover/note:opacity-100 focus-within:opacity-100 has-data-[popup-open]:opacity-100",
        )}
      >
        <Menu>
          <MenuTrigger
            render={
              <IconButton
                icon={DotsThree}
                iconWeight="bold"
                size="sm"
                label={words.optionsFor(item.title)}
                tooltip={words.optionsHint}
              />
            }
          />
          <MenuContent align="end">
            <MenuItem
              icon={<Icon icon={unread ? Check : EnvelopeSimple} />}
              onClick={() => setRead(unread ? ids : [item.id], unread)}
            >
              {unread ? words.markAsRead : words.markAsUnread}
            </MenuItem>
            {onMute && item.kind && (
              <MenuItem
                icon={<Icon icon={BellSlash} />}
                onClick={() => item.kind && onMute(item.kind)}
              >
                {words.mute(item.kind.label)}
              </MenuItem>
            )}
          </MenuContent>
        </Menu>
      </div>
    </li>
  );
}

const TONE = {
  info: "bg-support-info-bg-subtle text-support-info-icon",
  success: "bg-support-success-bg-subtle text-support-success-icon",
  warning: "bg-support-warning-bg-subtle text-support-warning-icon",
  danger: "bg-support-danger-bg-subtle text-support-danger-icon",
  discovery: "bg-support-discovery-bg-subtle text-support-discovery-icon",
} as const;

function Picture({ item }: { item: NotificationItem }) {
  if (item.actor && !item.tone)
    return <Avatar name={item.actor.name} image={item.actor.image} size="lg" decorative />;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-notification",
        item.tone ? TONE[item.tone] : "bg-notification-icon-background text-notification-icon",
      )}
    >
      <Icon icon={item.icon ?? (item.tone ? toneIcons[item.tone] : Bell)} size="sm" />
    </span>
  );
}

export interface NotificationBellProps extends Omit<NotificationPanelProps, "hideTitle"> {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * The bell in the App Header, with how many are unread, and the Notification Panel it opens. On
 * phones the panel rises from the bottom.
 */
export function NotificationBell({
  open,
  onOpenChange,
  className,
  ...panel
}: NotificationBellProps): ReactElement {
  const words = useWords("notifications", notificationWords);
  const count = panel.items.filter((item) => item.unread).length;
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <AppHeaderAction
            icon={Bell}
            label={words.title}
            count={count}
            countLabel={words.unreadCount}
          />
        }
      />
      <PopoverContent
        align="end"
        width="lg"
        padding="none"
        aria-label={words.title}
        className={cn("md:h-[min(40rem,var(--available-height))]", className)}
      >
        <NotificationPanel {...panel} className="h-full max-md:h-[72dvh]" />
      </PopoverContent>
    </Popover>
  );
}
