import { ArrowUp, CaretDown, ClockCounterClockwise, Lightning } from "@phosphor-icons/react";
import { Fragment, type ReactElement, type ReactNode, useId, useState } from "react";
import { Avatar, type AvatarImage } from "../avatar/avatar";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { useFormat } from "../formatted-value/format-provider";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { useCount } from "../lib/count";
import { resolveLocale } from "../lib/locale";
import { daysBetween, toDay, useNow } from "../lib/time";
import { useWords, withNode } from "../lib/use-words";
import { RelativeTime } from "../relative-time/relative-time";
import { Switch } from "../switch/switch";
import { activityFeedWords } from "./words";

export interface ActivityItem {
  id: string;
  /** Who did it. For an import or a rule, its name with `automatic`. */
  actor: { name: string; image?: AvatarImage };
  /** What they did, as the words after their name: "approved", "added 2 files to". */
  action: ReactNode;
  /** What they did it to, usually a Link. */
  target?: ReactNode;
  date: Date | number;
  /** Done by the system, not a person. Drawn quieter, and people can hide these. */
  automatic?: boolean;
  /** An icon for automatic events. @default a lightning bolt */
  icon?: IconComponent;
  /** Three or more in a row by one person with the same kind fold into one line. */
  kind?: string;
  /** Detail under the line: a Change List, a quoted comment, files. */
  children?: ReactNode;
}

export interface ActivityFeedProps {
  /** In any order. The feed puts the newest first. */
  items: readonly ActivityItem[];
  /** Names it for screen readers: "Invoice 2087 Activity". */
  label: string;
  /** When this person last looked. The feed draws a line under everything newer. */
  lastSeen?: Date | number | null;
  /** Adds a switch to hide automatic events, when there are any. @default true */
  automaticSwitch?: boolean;
  /** Loads older events. Shows a button after the last one. */
  onLoadMore?: () => void;
  loadingMore?: boolean;
  /** @default 3 */
  headingLevel?: 2 | 3 | 4;
  empty?: ReactNode;
  locale?: string;
  timeZone?: string;
  /** For tests and previews: the time to measure from. */
  now?: number;
  className?: string;
}

type Block = { items: ActivityItem[]; isNew: boolean };

/**
 * Who did what and when, newest first, under a heading for each day. Repeated actions fold into
 * one line, people and automatic events look different, and a line marks where this person
 * stopped reading last time.
 */
export function ActivityFeed({
  items,
  label,
  lastSeen,
  automaticSwitch = true,
  onLoadMore,
  loadingMore = false,
  headingLevel = 3,
  empty,
  locale,
  timeZone,
  now: fixedNow,
  className,
}: ActivityFeedProps): ReactElement {
  const words = useWords("activityFeed", activityFeedWords);
  const write = useCount();
  const ticking = useNow();
  const now = fixedNow ?? ticking;
  const settings = useFormat();
  const language = resolveLocale(locale ?? settings.locale);
  const zone = timeZone ?? settings.timeZone;
  const [showAutomatic, setShowAutomatic] = useState(true);
  const base = useId();
  const Heading = `h${headingLevel}` as const;

  const hasAutomatic = automaticSwitch && items.some((item) => item.automatic);
  const list = [...items]
    .filter((item) => showAutomatic || !item.automatic)
    .sort((a, b) => Number(b.date) - Number(a.date));
  const seen = lastSeen === undefined || lastSeen === null ? null : Number(lastSeen);
  const isNew = (item: ActivityItem) => seen !== null && Number(item.date) > seen;
  const newCount = list.filter(isNew).length;
  const showLine = newCount > 0 && newCount < list.length;

  const today = toDay(now, zone);
  const days: { key: string; date: Date; blocks: Block[] }[] = [];
  for (const item of list) {
    const key = toDay(item.date, zone);
    let day = days.at(-1);
    if (day?.key !== key) {
      day = { key, date: new Date(item.date), blocks: [] };
      days.push(day);
    }
    const block = day.blocks.at(-1);
    const first = block?.items[0];
    if (
      block &&
      first?.kind &&
      first.kind === item.kind &&
      first.actor.name === item.actor.name &&
      block.isNew === isNew(item)
    )
      block.items.push(item);
    else day.blocks.push({ items: [item], isNew: isNew(item) });
  }

  const nameDay = (date: Date, key: string): string => {
    const days = daysBetween(key, today);
    if (days === 0) return words.today;
    if (days === 1) return words.yesterday;
    return new Intl.DateTimeFormat(language, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: key.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
      timeZone: zone,
    }).format(date);
  };

  if (items.length === 0) {
    return (
      <div className={className}>
        {empty ?? (
          <EmptyState
            size="sm"
            icon={ClockCounterClockwise}
            title={words.empty}
            headingLevel={headingLevel}
          >
            {words.emptyText}
          </EmptyState>
        )}
      </div>
    );
  }

  let passed = 0;
  return (
    <section aria-label={label} className={cn("min-w-0", className)}>
      {hasAutomatic && (
        <div className="mb-3 flex justify-end">
          <Switch
            size="sm"
            className="w-fit"
            label={words.automatic}
            labelPosition="start"
            checked={showAutomatic}
            onCheckedChange={setShowAutomatic}
          />
        </div>
      )}
      <div className="flex flex-col gap-5">
        {days.map((day) => (
          <div key={day.key}>
            <Heading
              id={`${base}-${day.key}`}
              className="mb-1.5 type-heading-compact-01 text-activity-day"
            >
              {nameDay(day.date, day.key)}
            </Heading>
            <ol aria-labelledby={`${base}-${day.key}`} className="flex flex-col">
              {day.blocks.map((block) => {
                passed += block.items.length;
                const line = showLine && passed === newCount;
                const folds = block.items.length >= 3;
                return (
                  <Fragment key={block.items[0]?.id}>
                    {folds ? (
                      <Folded
                        items={block.items}
                        now={fixedNow}
                        today={day.key === today}
                        locale={language}
                        timeZone={zone}
                      />
                    ) : (
                      block.items.map((item) => (
                        <Event
                          key={item.id}
                          item={item}
                          now={fixedNow}
                          today={day.key === today}
                          locale={language}
                          timeZone={zone}
                        />
                      ))
                    )}
                    {line && (
                      <li className="my-1.5 flex items-center gap-2 type-label-01 font-semibold text-activity-new-text">
                        <span className="flex items-center gap-1">
                          <Icon icon={ArrowUp} size={12} weight="bold" />
                          {words.newSince(write(newCount))}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-0.5 flex-1 rounded-full bg-activity-new-line"
                        />
                      </li>
                    )}
                  </Fragment>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
      {onLoadMore && (
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          loading={loadingMore}
          onClick={onLoadMore}
        >
          {words.loadOlder}
        </Button>
      )}
    </section>
  );
}

interface EventProps {
  /** Under another day, the clock says more than "3 days ago". */
  today: boolean;
  item: ActivityItem;
  now?: number;
  locale: string;
  timeZone?: string;
  /** After the target: "and 4 more". */
  extra?: ReactNode;
  below?: ReactNode;
}

function Event({ item, today, now, locale, timeZone, extra, below }: EventProps) {
  const { actor, automatic } = item;
  return (
    <li className="flex min-w-0 gap-3 py-2 compact:py-1.5" data-automatic={automatic || undefined}>
      {automatic ? (
        <span
          aria-hidden="true"
          className="mx-0.5 flex size-5 shrink-0 items-center justify-center rounded-control bg-activity-system-background text-activity-system-icon"
        >
          <Icon icon={item.icon ?? Lightning} size={12} />
        </span>
      ) : (
        <Avatar name={actor.name} image={actor.image} size="md" decorative />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 pt-px type-body-compact-01 text-activity-text">
          <span className="min-w-0 break-words">
            <span className={cn(!automatic && "font-medium text-activity-actor")}>
              {actor.name}
            </span>{" "}
            {item.action}
            {item.target && <> {item.target}</>}
            {extra}
          </span>
          <RelativeTime
            date={item.date}
            format={today ? "auto" : "time"}
            now={now}
            locale={locale}
            timeZone={timeZone}
            className="type-helper-01 text-activity-time"
          />
        </div>
        {item.children && !extra && <div className="mt-1.5">{item.children}</div>}
        {below}
      </div>
    </li>
  );
}

/** Three or more of the same: the newest one, "and 4 more", and the rest on request. */
function Folded({ items, ...rest }: { items: ActivityItem[] } & Omit<EventProps, "item">) {
  const words = useWords("activityFeed", activityFeedWords);
  const [open, setOpen] = useState(false);
  const id = useId();
  const [first, ...others] = items as [ActivityItem, ...ActivityItem[]];
  return (
    <Event
      {...rest}
      item={first}
      extra={
        <>
          {" "}
          {withNode(
            words.andMore,
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen(!open)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-0.5 rounded-[2px] font-medium text-link-text underline-offset-[0.2em] hover:underline",
                "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              )}
            >
              {words.more(others.length)}
              <Icon
                icon={CaretDown}
                size={12}
                weight="bold"
                className={cn(
                  "transition-[rotate] duration-moderate-01 reduced-motion:transition-none",
                  open && "rotate-180",
                )}
              />
            </button>,
          )}
        </>
      }
      below={
        <ul
          id={id}
          hidden={!open}
          className="mt-1.5 animate-enter border-s-2 border-activity-line ps-3 reduced-motion:animate-none"
        >
          {others.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-baseline gap-x-2 py-1 type-body-compact-01 text-activity-text"
            >
              <span className="min-w-0 break-words">
                <span className="sr-only">{item.actor.name} </span>
                {item.action} {item.target}
              </span>
              <RelativeTime
                date={item.date}
                format={rest.today ? "auto" : "time"}
                now={rest.now}
                locale={rest.locale}
                timeZone={rest.timeZone}
                className="type-helper-01 text-activity-time"
              />
            </li>
          ))}
        </ul>
      }
    />
  );
}
