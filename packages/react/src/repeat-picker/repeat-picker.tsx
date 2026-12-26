import { type ReactElement, useEffect, useState } from "react";
import { Button } from "../button/button";
import { DatePicker } from "../date-picker/date-picker";
import { Dialog, DialogContent } from "../dialog/dialog";
import { cn } from "../lib/cn";
import { toDay } from "../lib/time";
import { useWords } from "../lib/use-words";
import { NumberInput } from "../number-input/number-input";
import { RadioGroup } from "../radio-group/radio-group";
import { useClock } from "../schedule/clock";
import { weekdayOf } from "../schedule/time-scale";
import { SegmentedControl } from "../segmented-control/segmented-control";
import { Select } from "../select/select";
import type { Weekday } from "../working-hours/hours";
import { describePlace, describeRepeat, type RepeatRule, repeatDays } from "./repeat";
import { repeatPickerWords, repeatScopeWords, repeatWords } from "./words";

const WEEK: readonly Weekday[] = [1, 2, 3, 4, 5, 6, 0];
/** Any week will do to write the names of the days. The 21st is a Monday. */
const dayFor = (day: Weekday) => `2026-12-${21 + ((day + 6) % 7)}`;

/** The rules people choose most, for the day it starts on. */
const usual = (start: string): Record<string, RepeatRule> => ({
  daily: { every: 1, unit: "day" },
  weekdays: { every: 1, unit: "week", on: [1, 2, 3, 4, 5] },
  weekly: { every: 1, unit: "week", on: [weekdayOf(start) as Weekday] },
  monthly: { every: 1, unit: "month", by: "date" },
  yearly: { every: 1, unit: "year", by: "date" },
});

const same = (a: RepeatRule, b: RepeatRule, start: string) =>
  describeRepeat(a, start) === describeRepeat(b, start);

export interface RepeatPickerProps {
  /** The first day, "2026-12-23". The choices follow it: "Every week on Wednesday". */
  start: string;
  /** Null when it does not repeat. */
  value?: RepeatRule | null;
  defaultValue?: RepeatRule | null;
  onValueChange?: (rule: RepeatRule | null) => void;
  /** How many of the next days to show. @default 4 */
  preview?: number;
  disabled?: boolean;
  /** Names the list when there is no Field Label. @default "Repeats" */
  "aria-label"?: string;
  className?: string;
}

/**
 * How often something comes back. The usual answers are one press away, and Custom opens the
 * rest. Whatever people choose is read back as a sentence with the next days, so nobody has to
 * work out what a rule means.
 */
export function RepeatPicker({
  start,
  value,
  defaultValue = null,
  onValueChange,
  preview = 4,
  disabled,
  "aria-label": given,
  className,
}: RepeatPickerProps): ReactElement {
  const words = useWords("repeatPicker", repeatPickerWords);
  const sentence = useWords("repeat", repeatWords);
  const label = given ?? words.label;
  const clock = useClock();
  const [inner, setInner] = useState<RepeatRule | null>(defaultValue);
  const rule = value === undefined ? inner : value;
  const presets = usual(start);
  const found = rule
    ? Object.keys(presets).find((key) => same(presets[key] as RepeatRule, rule, start))
    : "none";
  const [custom, setCustom] = useState(rule !== null && !found);

  const commit = (next: RepeatRule | null) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  const set = (change: Partial<RepeatRule>) => rule && commit({ ...rule, ...change });
  const ends = rule?.until ? "on" : rule?.times ? "after" : "never";
  // One more than people see, to know whether it goes on.
  const ahead = rule ? repeatDays(rule, start, { limit: preview + 1 }) : [];
  const next = ahead.slice(0, preview);
  const listed = next.map((day) => `${clock.weekday(day)} ${clock.shortDay(day)}`).join(", ");
  const days = ahead.length > preview ? words.andSoOn(listed) : listed;
  const chosen = rule?.on?.length ? rule.on : [weekdayOf(start) as Weekday];

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <Select
        aria-label={label}
        disabled={disabled}
        value={custom && rule ? "custom" : (found ?? "custom")}
        onValueChange={(key) => {
          setCustom(key === "custom");
          if (key === "none") commit(null);
          else if (key === "custom")
            commit(rule ?? { every: 1, unit: "week", on: [weekdayOf(start) as Weekday] });
          else commit(presets[key as string] ?? null);
        }}
        items={[
          { value: "none", label: words.never },
          ...["daily", "weekdays", "weekly", "monthly", "yearly"].map((key) => ({
            value: key,
            label: describeRepeat(presets[key] as RepeatRule, start, clock.locale, sentence),
          })),
          { value: "custom", label: words.custom },
        ]}
      />
      {rule && custom && (
        <fieldset
          aria-label={words.customFor(label)}
          disabled={disabled}
          className="m-0 flex min-w-0 animate-enter flex-col gap-3 border-0 p-0 reduced-motion:animate-none"
        >
          <div className="flex flex-wrap items-center gap-2 type-body-compact-01 text-repeat-text">
            <span>{words.every}</span>
            <NumberInput
              aria-label={words.howMany}
              value={rule.every}
              min={1}
              max={99}
              width={3}
              onValueChange={(every) => set({ every: every ?? 1 })}
            />
            <SegmentedControl
              aria-label={words.units}
              value={rule.unit}
              onValueChange={(unit) =>
                set({
                  unit: unit as RepeatRule["unit"],
                  on: unit === "week" ? [weekdayOf(start) as Weekday] : undefined,
                  by: unit === "month" || unit === "year" ? "date" : undefined,
                })
              }
              options={(["day", "week", "month", "year"] as const).map((unit) => ({
                value: unit,
                label: words[unit](rule.every),
              }))}
            />
          </div>
          {rule.unit === "week" && (
            <fieldset aria-label={words.on} className="m-0 flex flex-wrap gap-1 border-0 p-0">
              {WEEK.map((day) => {
                const on = chosen.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      const days = on ? chosen.filter((each) => each !== day) : [...chosen, day];
                      // One day at least, or it would never come back.
                      if (days.length > 0) set({ on: days });
                    }}
                    className={cn(
                      "relative h-control-md min-w-11 cursor-pointer rounded-repeat border border-repeat-day-border bg-repeat-day px-2 type-body-compact-01 text-repeat-day-text",
                      "transition-colors duration-fast-02 hover:bg-repeat-day-hover disabled:cursor-not-allowed disabled:opacity-40",
                      "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                      on &&
                        "border-repeat-day-selected bg-repeat-day-selected font-medium text-repeat-day-selected-text hover:bg-repeat-day-selected",
                    )}
                  >
                    <span className="sr-only">{clock.weekday(dayFor(day), "long")}</span>
                    <span aria-hidden>{clock.weekday(dayFor(day))}</span>
                  </button>
                );
              })}
            </fieldset>
          )}
          {(rule.unit === "month" || rule.unit === "year") && (
            <Select
              aria-label={words.on}
              value={rule.by ?? "date"}
              onValueChange={(by) => set({ by: by as RepeatRule["by"] })}
              items={(["date", "weekday", "last-day"] as const).map((by) => {
                const place = describePlace({ unit: rule.unit, by }, start, clock.locale, sentence);
                return {
                  value: by,
                  label: place.charAt(0).toLocaleUpperCase(clock.locale) + place.slice(1),
                };
              })}
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl
              aria-label={words.ends}
              value={ends}
              onValueChange={(way) =>
                set({
                  until:
                    way === "on"
                      ? (repeatDays({ ...rule, until: undefined, times: 10 }, start).at(-1) ??
                        start)
                      : undefined,
                  times: way === "after" ? 10 : undefined,
                })
              }
              options={[
                { value: "never", label: words.neverEnds },
                { value: "on", label: words.untilDay },
                { value: "after", label: words.someTimes },
              ]}
            />
            {ends === "on" && rule.until && (
              <DatePicker
                aria-label={words.lastDay}
                value={new Date(`${rule.until}T00:00:00`)}
                min={new Date(`${start}T00:00:00`)}
                onValueChange={(date) => date && set({ until: toDay(date) })}
              />
            )}
            {ends === "after" && (
              <NumberInput
                aria-label={words.numberOfTimes}
                value={rule.times ?? 10}
                min={1}
                max={999}
                width={4}
                suffix={words.times}
                onValueChange={(times) => set({ times: times ?? 1 })}
              />
            )}
          </div>
        </fieldset>
      )}
      {rule && (
        <div
          role="status"
          className="rounded-repeat bg-repeat-sentence-background px-3 py-2 type-body-compact-01 text-repeat-sentence"
        >
          {custom && (
            <div className="font-medium">{describeRepeat(rule, start, clock.locale, sentence)}</div>
          )}
          <div className="text-repeat-text">
            {next.length === 0 ? words.noDays : custom ? days : words.next(days)}
          </div>
        </div>
      )}
    </div>
  );
}

export type RepeatScope = "this" | "following" | "all";

export interface RepeatScopeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What changes, in Title Case: "Team Meeting". */
  title: string;
  /** Whether people are changing or deleting, for the right words. @default "change" */
  action?: "change" | "delete";
  /** Called with what people meant: this one, this and later ones, or all. */
  onChoose: (scope: RepeatScope) => void;
}

/** Asks what a change to something that repeats is for: this one, all that follow, or all of them. */
export function RepeatScopeDialog({
  open,
  onOpenChange,
  title,
  action = "change",
  onChoose,
}: RepeatScopeDialogProps): ReactElement {
  const [scope, setScope] = useState<RepeatScope>("this");
  const words = useWords("repeatScope", repeatScopeWords);
  const deletes = action === "delete";
  // Each time it asks afresh, starting from the smallest change.
  useEffect(() => {
    if (open) setScope("this");
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="sm"
        title={deletes ? words.deleteTitle(title) : words.changeTitle(title)}
        description={words.description}
        footer={
          <>
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              {words.cancel}
            </Button>
            <Button
              variant={deletes ? "danger" : "primary"}
              onClick={() => {
                onChoose(scope);
                onOpenChange(false);
              }}
            >
              {deletes ? words.delete : words.change}
            </Button>
          </>
        }
      >
        <RadioGroup
          label={deletes ? words.whatToDelete : words.whatToChange}
          value={scope}
          onValueChange={(next) => setScope(next as RepeatScope)}
          options={[
            { value: "this", label: words.onlyThis },
            { value: "following", label: words.following },
            { value: "all", label: words.all, description: words.allDescription },
          ]}
        />
      </DialogContent>
    </Dialog>
  );
}
