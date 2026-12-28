import { Info } from "@phosphor-icons/react";
import { type ReactElement, useId, useState } from "react";
import { DatePicker, type DatePickerProps } from "../date-picker/date-picker";
import { useFieldContext } from "../field/field";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { formatExact, fromLocal, toDay, toInstant, toLocal, utcOffset } from "../lib/time";
import { useWords } from "../lib/use-words";
import { useClock } from "../schedule/clock";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { TimeInput, type TimeInputProps } from "../time-input/time-input";
import { dateTimePickerWords } from "./words";

const HOUR = 3_600_000;

const clockAt = (at: number, timeZone?: string) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  }).format(at);

/**
 * Twice a year the clocks change. A time in the skipped hour does not exist, and a time in the
 * repeated hour happens twice.
 */
export function readClockChange(
  day: string,
  time: string,
  timeZone?: string,
): { kind: "skipped"; becomes: string } | { kind: "twice"; first: Date; second: Date } | null {
  const at = toInstant(day, time, timeZone);
  if (clockAt(at.getTime(), timeZone) !== time)
    return { kind: "skipped", becomes: clockAt(at.getTime(), timeZone) };
  // Half an hour on Lord Howe Island, an hour everywhere else.
  for (const gap of [HOUR / 2, HOUR]) {
    const later = at.getTime() + gap;
    if (clockAt(later, timeZone) === time && toDay(later, timeZone) === day)
      return { kind: "twice", first: at, second: new Date(later) };
  }
  return null;
}

export interface DateTimePickerProps {
  /** The moment, or null while the day or the time is missing. */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (value: Date | null) => void;
  /** The place whose clock people read: "America/New_York". @default the app's, else the person's own */
  timeZone?: string;
  /** The first day that can be chosen, as "2026-12-23". */
  min?: string;
  /** The last day that can be chosen. */
  max?: string;
  disabledDays?: DatePickerProps["disabledDays"];
  /** Minutes between the times in the list. @default 30 */
  step?: TimeInputProps["step"];
  /** The first time in the list. */
  listStart?: string;
  /** The last time in the list. */
  listEnd?: string;
  hourCycle?: 12 | 24;
  /** Filled in when people choose a day first: "09:00". */
  usualTime?: string;
  /** Shows the time zone beside the time. @default true */
  showZone?: boolean;
  size?: TimeInputProps["size"];
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** The moment is sent with the form under this name, in UTC. */
  name?: string;
  /** Names the pair, in Title Case, when there is no Field Label: "Arrival". */
  "aria-label"?: string;
  className?: string;
}

/**
 * A day and a time that together are one moment, with the time zone in plain sight. When the
 * clocks change it says so: a skipped time moves on by itself, and for a time that comes twice
 * people choose which one they mean.
 */
export function DateTimePicker({
  value,
  defaultValue = null,
  onValueChange,
  timeZone: zone,
  min,
  max,
  disabledDays,
  step,
  listStart,
  listEnd,
  hourCycle: cycle,
  usualTime,
  showZone = true,
  size = "md",
  disabled,
  readOnly,
  required,
  name,
  "aria-label": given,
  className,
}: DateTimePickerProps): ReactElement {
  const words = useWords("dateTimePicker", dateTimePickerWords);
  const field = useFieldContext();
  const label = given ?? field.label ?? words.label;
  const dayId = useId();
  const timeId = useId();
  const settings = useFormat();
  const clock = useClock();
  const hourCycle = cycle ?? clock.hourCycle;
  const timeZone = zone ?? settings.timeZone;
  const [inner, setInner] = useState<Date | null>(defaultValue);
  const current = value === undefined ? inner : value;
  // Half an answer is kept here until the other half is there.
  const [half, setHalf] = useState<{ day: string | null; time: string | null }>({
    day: null,
    time: null,
  });
  const day = current ? toDay(current, timeZone) : half.day;
  const time = current ? clockAt(current.getTime(), timeZone) : half.time;
  const [moved, setMoved] = useState<{ from: string; to: string; at: number } | null>(null);
  // What people type stays as they type it. A skipped time only moves on once they leave the field.
  const [typing, setTyping] = useState<string | null>(null);
  const change = day && time ? readClockChange(day, time, timeZone) : null;
  const skipped = moved && current?.getTime() === moved.at ? moved : null;

  // The notes write a time the way the field does.
  const say = (at: string) =>
    new Intl.DateTimeFormat(clock.locale, {
      hour: "numeric",
      minute: "2-digit",
      hour12: hourCycle === 12,
      timeZone: "UTC",
    }).format(new Date(`2026-01-01T${at}:00Z`));

  const commit = (next: Date | null) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const put = (nextDay: string | null, nextTime: string | null) => {
    setHalf({ day: nextDay, time: nextTime });
    if (!nextDay || !nextTime) {
      if (current) commit(null);
      return;
    }
    const next = toInstant(nextDay, nextTime, timeZone);
    const jump = readClockChange(nextDay, nextTime, timeZone);
    setMoved(
      jump?.kind === "skipped" ? { from: nextTime, to: jump.becomes, at: next.getTime() } : null,
    );
    commit(next);
  };

  return (
    <fieldset
      aria-label={label}
      className={cn("m-0 min-w-0 border-0 p-0", className)}
      onBlur={() => setTyping(null)}
    >
      {/* A Field names every box in it with its label, and only names by id win over that. */}
      <span id={dayId} hidden>
        {words.day(label)}
      </span>
      <span id={timeId} hidden>
        {words.time(label)}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <DatePicker
          aria-labelledby={dayId}
          value={day ? toLocal(day) : null}
          onValueChange={(date) => put(date ? fromLocal(date) : null, time ?? usualTime ?? null)}
          min={min ? toLocal(min) : undefined}
          max={max ? toLocal(max) : undefined}
          disabledDays={disabledDays}
          size={size}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
        />
        <TimeInput
          aria-labelledby={timeId}
          value={typing ?? time}
          onValueChange={(next) => {
            setTyping(next);
            put(day, next);
          }}
          step={step}
          listStart={listStart}
          listEnd={listEnd}
          hourCycle={hourCycle}
          size={size}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
        />
        {showZone && (
          <span className="type-helper-01 text-field-description">
            {utcOffset(current ?? new Date(), timeZone)}
          </span>
        )}
      </div>
      {change?.kind === "twice" && current && time && (
        <div className="mt-2 flex animate-enter flex-wrap items-center gap-2 type-helper-01 text-field-description reduced-motion:animate-none">
          <span>{words.twice(say(time))}</span>
          <SegmentedControl
            size="sm"
            aria-label={words.which(say(time))}
            options={[
              { value: "first", label: words.first(utcOffset(change.first, timeZone)) },
              { value: "second", label: words.second(utcOffset(change.second, timeZone)) },
            ]}
            value={current.getTime() === change.second.getTime() ? "second" : "first"}
            onValueChange={(which) => commit(which === "second" ? change.second : change.first)}
          />
        </div>
      )}
      {skipped && (
        <p
          role="status"
          className="m-0 mt-2 flex animate-enter items-start gap-1.5 type-helper-01 text-field-description reduced-motion:animate-none"
        >
          <Icon icon={Info} size="sm" className="mt-px shrink-0" />
          {words.skipped(say(skipped.from), say(skipped.to))}
        </p>
      )}
      {name && <input type="hidden" name={name} value={current ? current.toISOString() : ""} />}
      {current && (
        <span className="sr-only">{formatExact(current, settings.locale, timeZone)}</span>
      )}
    </fieldset>
  );
}
