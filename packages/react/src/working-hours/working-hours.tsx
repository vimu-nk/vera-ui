import { CalendarPlus, Copy, Minus, Plus, Trash } from "@phosphor-icons/react";
import { type ReactElement, type ReactNode, useState } from "react";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { firstWeekday } from "../lib/locale";
import { toDay } from "../lib/time";
import { useWords, withNode } from "../lib/use-words";
import { announce } from "../live-announcer/live-announcer";
import { RollingNumber } from "../rolling-number/rolling-number";
import { useClock } from "../schedule/clock";
import { weekdayOf } from "../schedule/time-scale";
import { Switch } from "../switch/switch";
import { TextInput } from "../text-input/text-input";
import { TimeInput } from "../time-input/time-input";
import { type OpenTime, toHours, type Weekday, type WorkingWeek, weekHours } from "./hours";
import { workingHoursWords } from "./words";

/** The days of a week, from its first day on. */
const weekFrom = (first: number) =>
  Array.from({ length: 7 }, (_, i) => ((first + i) % 7) as Weekday);
/** Any week will do to write the names of the days. The 21st is a Monday. */
const dayFor = (day: Weekday) => `2026-12-${21 + ((day + 6) % 7)}`;
const pad = (n: number) => String(n).padStart(2, "0");
const toClock = (hours: number) =>
  `${pad(Math.floor(hours) % 24)}:${pad(Math.round((hours % 1) * 60))}`;
/** Midnight at the end of a day is 24, not 0. */
const endHours = (time: OpenTime) => toHours(time.to) || 24;
const length = (time: OpenTime) => endHours(time) - toHours(time.from);

/** Why a day cannot be right, in a sentence. */
function problemIn(
  times: readonly OpenTime[],
  words: typeof workingHoursWords,
): string | undefined {
  if (times.some((time) => length(time) <= 0)) return words.endBeforeStart;
  const sorted = [...times].sort((a, b) => toHours(a.from) - toHours(b.from));
  if (sorted.some((time, i) => i > 0 && toHours(time.from) < endHours(sorted[i - 1] as OpenTime)))
    return words.overlap;
  return undefined;
}

/** The day as a ruler of 24 notches, filled where it is open. */
function DayTrack({ times }: { times: readonly OpenTime[] }): ReactElement {
  return (
    <span
      aria-hidden
      className="relative h-2 min-w-16 flex-1 overflow-hidden rounded-full bg-hours-track"
    >
      {times
        .filter((time) => length(time) > 0)
        .map((time, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: a bar slides to its new times
            key={i}
            className="absolute inset-y-0 w-full origin-left bg-hours-open transition-[scale,translate] duration-moderate-01 ease-productive-standard reduced-motion:transition-none"
            style={{
              translate: `${(toHours(time.from) / 24) * 100}% 0`,
              scale: `${length(time) / 24} 1`,
            }}
          />
        ))}
    </span>
  );
}

interface TimesProps {
  name: string;
  times: readonly OpenTime[];
  onChange: (times: OpenTime[]) => void;
  disabled?: boolean;
  /** One more button after the last time. */
  action?: ReactNode;
}

/** The open times of one day, with a break between each two. */
function Times({ name, times, onChange, disabled, action }: TimesProps): ReactElement {
  const words = useWords("workingHours", workingHoursWords);
  const clock = useClock();
  const set = (index: number, change: Partial<OpenTime>) =>
    onChange(times.map((time, i) => (i === index ? { ...time, ...change } : time)));
  const problem = problemIn(times, words);
  const longest = times.reduce((most, time, i) => {
    const best = times[most];
    return best && length(time) > length(best) ? i : most;
  }, 0);
  /** Around the middle of the longest part, on a whole hour. */
  const split = () => {
    const at = times[longest];
    if (!at) return;
    const middle = Math.round((toHours(at.from) + endHours(at)) / 2 - 0.5);
    onChange([
      ...times.slice(0, longest),
      { from: at.from, to: toClock(middle) },
      { from: toClock(middle + 1), to: at.to },
      ...times.slice(longest + 1),
    ]);
  };
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {times.map((time, i) => (
          // Without room, the end goes below the start, together with its buttons.
          // biome-ignore lint/suspicious/noArrayIndexKey: times are known by their order
          <div key={i} className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-1.5">
              <TimeInput
                aria-label={words.opens(name, times.length > 1 ? i + 1 : undefined)}
                value={time.from}
                onValueChange={(from) => from && set(i, { from })}
                disabled={disabled}
                hourCycle={clock.hourCycle}
              />
              <span className="type-body-compact-01 text-hours-text">{words.to}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <TimeInput
                aria-label={words.closes(name, times.length > 1 ? i + 1 : undefined)}
                value={time.to === "24:00" ? "00:00" : time.to}
                onValueChange={(to) => to && set(i, { to: to === "00:00" ? "24:00" : to })}
                disabled={disabled}
                hourCycle={clock.hourCycle}
              />
              {times.length > 1 && (
                <IconButton
                  label={words.removePart(i + 1)}
                  variant="ghost"
                  icon={Minus}
                  disabled={disabled}
                  onClick={() => onChange(times.filter((_, each) => each !== i))}
                />
              )}
              {i === times.length - 1 && !disabled && times.length < 4 && (
                <IconButton
                  label={words.addBreak(name)}
                  variant="ghost"
                  icon={Plus}
                  disabled={length(times[longest] as OpenTime) < 2}
                  onClick={split}
                />
              )}
              {i === times.length - 1 && action}
            </div>
          </div>
        ))}
      </div>
      {problem && (
        <p role="alert" className="m-0 type-helper-01 text-field-error">
          {problem}
        </p>
      )}
    </div>
  );
}

export interface WorkingHoursProps {
  value?: WorkingWeek;
  defaultValue?: WorkingWeek;
  onValueChange?: (week: WorkingWeek) => void;
  /** What a day opens with when people turn it on. @default 8:00 AM to 5:00 PM */
  usual?: OpenTime;
  /** Holidays and days with other hours, under the week. @default true */
  showSpecial?: boolean;
  readOnly?: boolean;
  /** Names the part, in Title Case. @default "Working Hours" */
  label?: string;
  className?: string;
}

const EMPTY: WorkingWeek = { days: {} };

/**
 * When a person or a place works: hours for each weekday, breaks, and holidays that go before
 * the week. Every schedule can take the result and shade the closed hours.
 */
export function WorkingHours({
  value,
  defaultValue = EMPTY,
  onValueChange,
  usual = { from: "08:00", to: "17:00" },
  showSpecial = true,
  readOnly = false,
  label,
  className,
}: WorkingHoursProps): ReactElement {
  const words = useWords("workingHours", workingHoursWords);
  const clock = useClock();
  const order = weekFrom(firstWeekday(clock.locale));
  const { timeZone } = useFormat();
  const [inner, setInner] = useState(defaultValue);
  const week = value ?? inner;
  const [last, setLast] = useState<Partial<Record<Weekday, readonly OpenTime[]>>>({});
  const special = [...(week.special ?? [])].sort((a, b) => a.day.localeCompare(b.day));
  const put = (next: WorkingWeek) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const setDay = (day: Weekday, times: readonly OpenTime[]) =>
    put({ ...week, days: { ...week.days, [day]: times } });
  const setSpecial = (day: string, change: Partial<(typeof special)[number]> | null) =>
    put({
      ...week,
      special: change
        ? special.map((each) => (each.day === day ? { ...each, ...change } : each))
        : special.filter((each) => each.day !== day),
    });
  const total = Math.round(weekHours(week) * 10) / 10;

  return (
    <section
      aria-label={label ?? words.label}
      className={cn(
        "@container w-full max-w-[58rem] rounded-hours border border-hours-border",
        className,
      )}
    >
      <ul className="m-0 list-none p-0">
        {order.map((day) => {
          const times = week.days[day] ?? [];
          const name = clock.weekday(dayFor(day), "long");
          const open = times.length > 0;
          return (
            <li
              key={day}
              className="flex flex-wrap items-start gap-x-4 gap-y-2 border-hours-border border-b px-4 py-2.5"
            >
              <div className="flex min-h-control-md w-28 shrink-0 items-center">
                {readOnly ? (
                  <span className="type-body-compact-01 font-medium text-hours-day">{name}</span>
                ) : (
                  <Switch
                    label={name}
                    checked={open}
                    onCheckedChange={(on) => {
                      if (!on) setLast({ ...last, [day]: times });
                      setDay(day, on ? (last[day] ?? [usual]) : []);
                    }}
                  />
                )}
              </div>
              {open ? (
                <>
                  {readOnly ? (
                    <div className="flex min-h-control-md w-48 items-center type-body-compact-01 text-hours-text tabular-nums">
                      {times.map((time) => clock.hours(time.from, time.to)).join(", ")}
                    </div>
                  ) : (
                    <Times
                      name={name}
                      times={times}
                      onChange={(next) => setDay(day, next)}
                      action={
                        <IconButton
                          label={words.copy(name)}
                          variant="ghost"
                          icon={Copy}
                          onClick={() => {
                            const days = { ...week.days };
                            for (const each of order) if (days[each]?.length) days[each] = times;
                            put({ ...week, days });
                            announce(words.copied(name));
                          }}
                        />
                      }
                    />
                  )}
                  <div className="hidden min-h-control-md min-w-0 flex-1 items-center @3xl:flex">
                    <DayTrack times={times} />
                  </div>
                </>
              ) : (
                <span className="flex min-h-control-md items-center type-body-compact-01 text-hours-closed-text">
                  {words.closed}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {showSpecial && (special.length > 0 || !readOnly) && (
        <div className="border-hours-border border-b px-4 py-3">
          <h3 className="m-0 mb-2 type-heading-compact-01 text-hours-day">{words.special}</h3>
          {special.length > 0 && (
            <ul className="m-0 mb-2 flex list-none flex-col gap-2 p-0">
              {special.map((each) => {
                const open = (each.open?.length ?? 0) > 0;
                const date = `${clock.weekday(each.day)} ${clock.shortDay(each.day)}`;
                return (
                  <li key={each.day} className="flex flex-wrap items-start gap-x-3 gap-y-1.5">
                    <span className="flex min-h-control-md w-24 shrink-0 items-center type-body-compact-01 text-hours-text tabular-nums">
                      {date}
                    </span>
                    {readOnly ? (
                      <span className="flex min-h-control-md items-center gap-3 type-body-compact-01 text-hours-day">
                        {each.name}
                        <span className="text-hours-text">
                          {open
                            ? each.open?.map((time) => clock.hours(time.from, time.to)).join(", ")
                            : words.closed}
                        </span>
                      </span>
                    ) : (
                      <>
                        <TextInput
                          aria-label={words.nameOf(date)}
                          value={each.name}
                          placeholder={words.namePlaceholder}
                          className="w-52"
                          onValueChange={(name) => setSpecial(each.day, { name })}
                        />
                        <div className="flex min-h-control-md items-center">
                          <Switch
                            label={words.open}
                            aria-label={words.openOn(date)}
                            checked={open}
                            onCheckedChange={(on) =>
                              setSpecial(each.day, {
                                open: on
                                  ? (week.days[weekdayOf(each.day) as Weekday] ?? [usual])
                                  : undefined,
                              })
                            }
                          />
                        </div>
                        {open && (
                          <Times
                            name={date}
                            times={each.open ?? []}
                            onChange={(times) => setSpecial(each.day, { open: times })}
                          />
                        )}
                        <IconButton
                          label={words.remove(each.name || date)}
                          variant="ghost"
                          icon={Trash}
                          className="ms-auto"
                          onClick={() => setSpecial(each.day, null)}
                        />
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {!readOnly && (
            <AddDay
              taken={special.map((each) => each.day)}
              onAdd={(day) => put({ ...week, special: [...special, { day, name: "" }] })}
              today={toDay(new Date(), timeZone)}
            />
          )}
        </div>
      )}
      <div className="flex items-baseline gap-1.5 px-4 py-2.5 type-body-compact-01 text-hours-text">
        {withNode(
          words.inWeek,
          <span className="font-medium text-hours-day">
            {withNode(words.hours, <RollingNumber value={total} />)}
          </span>,
        )}
      </div>
    </section>
  );
}

function AddDay({
  taken,
  today,
  onAdd,
}: {
  taken: readonly string[];
  today: string;
  onAdd: (day: string) => void;
}): ReactElement {
  const words = useWords("workingHours", workingHoursWords);
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Button
        size="sm"
        variant="secondary"
        startIcon={<Icon icon={CalendarPlus} />}
        onClick={() => setOpen(true)}
      >
        {words.addDay}
      </Button>
    );
  return (
    <div className="flex items-center gap-2">
      <DatePicker
        aria-label={words.dayToAdd}
        min={new Date(`${today}T00:00:00`)}
        disabledDays={taken.map((day) => new Date(`${day}T00:00:00`))}
        onValueChange={(date) => {
          if (!date) return;
          onAdd(toDay(date));
          setOpen(false);
        }}
      />
      <Button variant="ghost" onClick={() => setOpen(false)}>
        {words.cancel}
      </Button>
    </div>
  );
}
