import { DotsSixVertical, MagicWand } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useState } from "react";
import { Button } from "../button/button";
import { EmptyState } from "../empty-state/empty-state";
import { Icon, type IconComponent } from "../icon/icon";
import { cn } from "../lib/cn";
import { hint } from "../lib/hint";
import { folding, useLeaving } from "../lib/leaving";
import { toDay, useNow } from "../lib/time";
import { useWords } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { LiveValue } from "../live-value/live-value";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { barLook } from "../schedule/bar";
import { carry } from "../schedule/carry";
import { useClock } from "../schedule/clock";
import type { ScheduleItem, SchedulePlace } from "../schedule/items";
import type { Verdict } from "../schedule/judge";
import { PlaceForm } from "../schedule/place-form";
import { addDays, atHour, MINUTE } from "../schedule/time-scale";
import { Spinner } from "../spinner/spinner";
import type { TagColor } from "../tag/tag";
import { unplannedListWords } from "./words";

export interface UnplannedItem {
  id: string;
  /** In Title Case: "Replace Front Tires". */
  title: string;
  /** A second line: a plate number, a customer. */
  note?: string;
  /** How long it takes. */
  minutes: number;
  color?: TagColor;
  icon?: IconComponent;
  /** The day it must be done by, "2026-12-24". */
  due?: string;
}

export interface UnplannedListProps<Item extends UnplannedItem = UnplannedItem> {
  /** In Title Case. @default "Not Planned Yet" */
  label?: string;
  items: readonly Item[];
  /** Gives something its place. Dragging it onto a schedule goes to the schedule's `onPlan`. */
  onPlan: (item: Item, place: SchedulePlace) => void;
  /** The best free places, soonest first. `findTimes` works them out from a schedule's items. */
  suggest?: (item: Item) => readonly SchedulePlace[] | Promise<readonly SchedulePlace[]>;
  /** The rows of the schedule, to choose one by hand. */
  resources?: readonly { id: string; name: string }[];
  /** "Bay" @default "Resource" */
  resourceLabel?: string;
  timeZone?: string;
  /** Says what is wrong with a place chosen by hand. */
  judge?: (item: Item, place: SchedulePlace) => Verdict<ScheduleItem>;
  /** Above the list, such as a search box. */
  toolbar?: ReactNode;
  /** Scrolls inside this height. */
  maxHeight?: number | string;
  /** @default 3 */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/**
 * Work that has no time yet. People drag it onto a schedule, or press Find a Time and choose one
 * of the first free places. What is due soonest comes first.
 */
export function UnplannedList<Item extends UnplannedItem = UnplannedItem>({
  label: givenLabel,
  items,
  onPlan,
  suggest,
  resources,
  resourceLabel: givenResource,
  timeZone,
  judge,
  toolbar,
  maxHeight,
  headingLevel = 3,
  className,
}: UnplannedListProps<Item>): ReactElement {
  const words = useWords("unplannedList", unplannedListWords);
  const label = givenLabel ?? words.label;
  const resourceLabel = givenResource ?? words.resource;
  const clock = useClock(timeZone);
  const Heading = `h${headingLevel}` as const;
  const today = toDay(useNow(), clock.timeZone);
  const [carried, setCarried] = useState<string | null>(null);
  const rows = useLeaving(items);
  const total = items.reduce((sum, item) => sum + item.minutes, 0);

  const dueWords = (day: string) =>
    day < today
      ? words.dueLate(clock.shortDay(day))
      : day === today
        ? words.dueToday
        : day === addDays(today, 1)
          ? words.dueTomorrow
          : words.due(`${clock.weekday(day)} ${clock.shortDay(day)}`);

  return (
    <section
      aria-label={label}
      className={cn(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-waiting border border-waiting-border bg-waiting-background",
        className,
      )}
      style={{ maxHeight }}
    >
      <div className="flex items-baseline gap-2 border-waiting-divider border-b px-3 py-2.5">
        <Heading className="m-0 type-heading-compact-01 text-waiting-title">{label}</Heading>
        <span className="type-helper-01 text-waiting-text tabular-nums">
          <LiveValue value={items.length} />
        </span>
        {total > 0 && (
          <span className="ms-auto type-helper-01 text-waiting-text tabular-nums">
            {clock.length(total)}
          </span>
        )}
      </div>
      {toolbar && <div className="border-waiting-divider border-b p-2">{toolbar}</div>}
      {rows.length === 0 ? (
        <div className="px-3 py-6">
          <EmptyState
            kind="all-done"
            size="sm"
            title={words.empty}
            headingLevel={headingLevel === 2 ? 3 : 4}
          >
            {words.emptyText}
          </EmptyState>
        </div>
      ) : (
        <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-0">
          {rows.map(({ item, leaving }) => (
            <li key={item.id} aria-hidden={leaving || undefined} className={folding(leaving)}>
              <div className="min-h-0 overflow-hidden">
                <div
                  onPointerDown={(event) => {
                    if ((event.target as HTMLElement).closest("button")) return;
                    carry(event, item, (on) => setCarried(on ? item.id : null));
                  }}
                  className={cn(
                    "group flex cursor-grab touch-manipulation select-none items-start gap-2 border-waiting-divider border-b py-2.5 ps-1.5 pe-2 transition-[background-color,opacity] duration-fast-02 hover:bg-waiting-background-hover",
                    carried === item.id && "opacity-40",
                  )}
                >
                  <Icon
                    icon={DotsSixVertical}
                    size="sm"
                    className="h-lh shrink-0 type-body-compact-01 text-waiting-handle"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span aria-hidden className={cn("size-3 shrink-0", barLook(item))} />
                      <span
                        className="truncate type-body-compact-01 font-medium text-waiting-title"
                        {...hint(item.title, { whenCut: true })}
                      >
                        {item.title}
                      </span>
                    </div>
                    <div className="mt-0.5 type-helper-01 text-waiting-text">
                      {clock.length(item.minutes)}
                      {item.note && `, ${item.note}`}
                    </div>
                    {item.due && (
                      <div
                        className={cn(
                          "type-helper-01",
                          item.due <= today ? "font-medium text-waiting-late" : "text-waiting-text",
                        )}
                      >
                        {dueWords(item.due)}
                      </div>
                    )}
                  </div>
                  <FindTime
                    item={item}
                    suggest={suggest}
                    resources={resources}
                    resourceLabel={resourceLabel}
                    timeZone={timeZone}
                    judge={judge}
                    onPlan={(place) => {
                      const row = resources?.find((each) => each.id === place.resource)?.name;
                      announce(
                        words.planned(
                          item.title,
                          [row, clock.when(place)].filter(Boolean).join(", "),
                        ),
                      );
                      onPlan(item, place);
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FindTime<Item extends UnplannedItem>({
  item,
  suggest,
  resources,
  resourceLabel,
  timeZone,
  judge,
  onPlan,
}: Pick<
  UnplannedListProps<Item>,
  "suggest" | "resources" | "resourceLabel" | "timeZone" | "judge"
> & {
  item: Item;
  onPlan: (place: SchedulePlace) => void;
}): ReactElement {
  const clock = useClock(timeZone);
  const words = useWords("unplannedList", unplannedListWords);
  const now = useNow();
  const today = toDay(now, clock.timeZone);
  const [open, setOpen] = useState(false);
  const [places, setPlaces] = useState<readonly SchedulePlace[] | null>(null);
  const [own, setOwn] = useState(false);
  const nextHour = Math.ceil(now / (60 * MINUTE)) * 60 * MINUTE;
  const usual = Math.max(nextHour, atHour(today, 8, clock.timeZone));
  const first = places?.[0] ?? {
    start: new Date(usual),
    end: new Date(usual + item.minutes * MINUTE),
    resource: resources?.[0]?.id,
  };
  const dayWords = (at: number) => {
    const day = toDay(at, clock.timeZone);
    return day === today
      ? words.today
      : day === addDays(today, 1)
        ? words.tomorrow
        : `${clock.weekday(day)} ${clock.shortDay(day)}`;
  };
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) return;
        setOwn(!suggest);
        setPlaces(null);
        if (suggest)
          Promise.resolve(suggest(item)).then(setPlaces, () => {
            setPlaces([]);
          });
      }}
    >
      <PopoverTrigger
        render={
          <Button variant="subtle" size="sm" aria-label={words.findTimeFor(item.title)}>
            {words.findTime}
          </Button>
        }
      />
      <PopoverContent
        title={own ? words.planNamed(item.title) : words.freeTimes}
        align="end"
        width={own ? "auto" : "sm"}
      >
        {own ? (
          <PlaceForm
            item={item}
            place={first}
            resources={resources}
            resourceLabel={resourceLabel}
            timeZone={timeZone}
            judge={judge && ((place) => judge(item, place))}
            submitLabel={words.plan}
            onCancel={() => (suggest ? setOwn(false) : setOpen(false))}
            onSubmit={(place) => {
              setOpen(false);
              onPlan(place);
            }}
          />
        ) : places === null ? (
          <Spinner size="sm" label={words.looking} />
        ) : (
          <div className="flex flex-col gap-1">
            {places.length === 0 && (
              <p className="m-0 mb-1 type-body-compact-01 text-popover-text">{words.noFreeTime}</p>
            )}
            {places.map((place, i) => {
              const from = Number(place.start);
              const row = resources?.find((each) => each.id === place.resource)?.name;
              return (
                <button
                  key={`${place.resource} ${from}`}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onPlan(place);
                  }}
                  className="-mx-2 flex cursor-pointer items-center gap-2 rounded-control bg-transparent px-2 py-1.5 text-start outline-none hover:bg-menu-item-background-hover focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block type-body-compact-01 font-medium text-popover-title tabular-nums">
                      {dayWords(from)}, {clock.times(from, Number(place.end))}
                    </span>
                    {row && <span className="block type-helper-01 text-popover-text">{row}</span>}
                  </span>
                  {i === 0 && (
                    <span className="flex items-center gap-1 type-label-01 text-popover-text">
                      <Icon icon={MagicWand} size="sm" />
                      {words.soonest}
                    </span>
                  )}
                </button>
              );
            })}
            <Button
              variant="secondary"
              size="sm"
              className="mt-1 self-start"
              onClick={() => setOwn(true)}
            >
              {words.chooseTime}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
