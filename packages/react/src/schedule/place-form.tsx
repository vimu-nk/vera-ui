import { type FormEvent, type ReactElement, useState } from "react";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { DateTimePicker } from "../date-time-picker/date-time-picker";
import { Field } from "../field/field";
import { daysBetween, isDayOnly, readDate, toDay } from "../lib/time";
import { useWords } from "../lib/use-words";
import { Select } from "../select/select";
import { useClock } from "./clock";
import { isAllDay, type ScheduleItem, type SchedulePlace, spanOf } from "./items";
import type { Verdict } from "./judge";
import { PlaceProblem } from "./problem";
import { addDays, MINUTE } from "./time-scale";
import { scheduleWords } from "./words";

export interface PlaceFormProps {
  /** What is moved or added, to name it in the form. */
  item: Pick<ScheduleItem, "title"> & Partial<ScheduleItem>;
  /** Where it is now, or where the form starts. */
  place: SchedulePlace;
  /** The rows people can choose from. Leave them out when there is only one. */
  resources?: readonly { id: string; name: string }[];
  /** "Vehicle", for the list of rows. */
  resourceLabel?: string;
  timeZone?: string;
  /** Says what is wrong with a place while people choose it. */
  judge?: (place: SchedulePlace) => Verdict<ScheduleItem>;
  /** @default "Move" */
  submitLabel?: string;
  /** Called with the place people chose. */
  onSubmit: (place: SchedulePlace) => void;
  /** Called when people leave it as it was. */
  onCancel: () => void;
}

/** The way to move something without dragging: choose the row and the times in a small form. */
export function PlaceForm({
  item,
  place,
  resources,
  resourceLabel,
  timeZone,
  judge,
  submitLabel,
  onSubmit,
  onCancel,
}: PlaceFormProps): ReactElement {
  const clock = useClock(timeZone);
  const words = useWords("schedule", scheduleWords);
  const [draft, setDraft] = useState(place);
  const [ends, setEnds] = useState(true);
  const allDay = isAllDay(draft);
  const { from, to } = spanOf(draft, clock.timeZone);
  const verdict = ends ? judge?.(draft) : undefined;
  // The end follows the start, so the length stays the same until people change it.
  const start = (next: Date | null) => {
    if (!next) return setEnds(false);
    setEnds(true);
    if (!allDay)
      return setDraft({ ...draft, start: next, end: new Date(next.getTime() + (to - from)) });
    const first = toDay(next);
    const by = daysBetween(draft.start as string, first);
    setDraft({ ...draft, start: first, end: addDays(draft.end as string, by) });
  };
  const local = (day: string) => new Date(`${day}T00:00:00`);
  const right = !allDay && ends && readDate(draft.end).getTime() < from + MINUTE;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        if (ends && !right && !verdict?.blocked) onSubmit(draft);
      }}
    >
      {resources && (
        <Field label={resourceLabel ?? words.row}>
          <Select
            value={draft.resource ?? null}
            onValueChange={(id) => setDraft({ ...draft, resource: id as string })}
            items={resources.map((each) => ({ value: each.id, label: each.name }))}
          />
        </Field>
      )}
      <div className="flex flex-col gap-1.5">
        <span className="type-label-01 text-field-label">{words.starts}</span>
        {allDay ? (
          <DatePicker
            aria-label={words.starts}
            value={isDayOnly(draft.start) ? local(draft.start) : null}
            onValueChange={start}
          />
        ) : (
          <DateTimePicker
            aria-label={words.starts}
            value={ends ? new Date(from) : undefined}
            defaultValue={new Date(from)}
            onValueChange={start}
            timeZone={clock.timeZone}
            step={15}
            hourCycle={clock.hourCycle}
          />
        )}
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="type-label-01 text-field-label">{words.ends}</span>
        {allDay ? (
          <DatePicker
            aria-label={words.ends}
            value={isDayOnly(draft.end) ? local(draft.end) : null}
            min={isDayOnly(draft.start) ? local(draft.start) : undefined}
            onValueChange={(day) => day && setDraft({ ...draft, end: toDay(day) })}
          />
        ) : (
          <DateTimePicker
            aria-label={words.ends}
            value={readDate(draft.end)}
            onValueChange={(end) => end && setDraft({ ...draft, end })}
            timeZone={clock.timeZone}
            step={15}
            hourCycle={clock.hourCycle}
          />
        )}
        <span className="type-helper-01 text-field-description">
          {right
            ? words.endBeforeStart
            : allDay
              ? clock.words.days(Math.round((to - from) / (1440 * MINUTE)))
              : words.takes(clock.length((to - from) / MINUTE))}
        </span>
      </div>
      <div role="status" className="empty:hidden">
        {verdict && verdict.words.length > 0 && (
          <PlaceProblem words={verdict.words} blocked={verdict.blocked} />
        )}
        {verdict && verdict.pushed.length > 0 && (
          <PlaceProblem
            words={[
              verdict.pushed.length === 1
                ? words.movesAlong(verdict.pushed[0]?.item.title ?? "")
                : words.othersMoveAlong(verdict.pushed.length),
            ]}
            quiet
          />
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {words.cancel}
        </Button>
        <Button type="submit" disabled={right || !ends || verdict?.blocked}>
          {submitLabel ?? words.move}
          <span className="sr-only"> {item.title}</span>
        </Button>
      </div>
    </form>
  );
}
