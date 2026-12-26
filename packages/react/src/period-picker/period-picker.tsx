import { Popover } from "@base-ui/react/popover";
import { CalendarBlank, CaretDown, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { type ReactElement, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "../button/button";
import { ButtonGroup } from "../button-group/button-group";
import { Calendar } from "../calendar/calendar";
import { calendarPopupClass } from "../date-picker/date-picker";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { IconButton } from "../icon-button/icon-button";
import { cn } from "../lib/cn";
import { plainSpaces, resolveLocale } from "../lib/locale";
import { toDay, useNow } from "../lib/time";
import { useWords, withNode } from "../lib/use-words";
import { Menu, MenuContent, MenuRadioGroup, MenuRadioItem, MenuTrigger } from "../menu/menu";
import {
  comparedPeriod,
  type Period,
  type PeriodComparison,
  type PeriodPreset,
  presetPeriod,
  stepPeriod,
} from "./period";
import { periodPickerWords } from "./words";

/** The chosen period, and the one its numbers are compared with. */
export interface PeriodChoice extends Period {
  /** Set while the period is one of the presets, so "This Month" can stay this month. */
  preset?: PeriodPreset;
  comparison: PeriodComparison;
  /** The days to compare with, worked out for you. Nothing when `comparison` is none. */
  compared: Period | null;
}

export interface PeriodPickerProps {
  value?: PeriodPreset | (Period & { preset?: PeriodPreset });
  /** @default "this-month" */
  defaultValue?: PeriodPreset | (Period & { preset?: PeriodPreset });
  /** What the period is compared with, when your app keeps it. */
  comparison?: PeriodComparison;
  /** What it is compared with at first. @default "previous" */
  defaultComparison?: PeriodComparison;
  /** Called with the days and what they are compared with, ready for a query. */
  onValueChange?: (choice: PeriodChoice) => void;
  /** The periods with a name that people can choose. @default the ten most used */
  presets?: readonly PeriodPreset[];
  /** Lets people pick their own days. @default true */
  custom?: boolean;
  /** Lets people choose what to compare with. @default true */
  compare?: boolean;
  /** Lets people move to days after today, for plans and schedules. @default false */
  future?: boolean;
  /** What "today" is. @default the current day in the app's time zone */
  today?: string;
  /** Names it for screen readers. @default "Period" */
  label?: string;
  /** @default "md" */
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}

const PRESETS: readonly PeriodPreset[] = [
  "today",
  "last-7-days",
  "last-30-days",
  "last-12-months",
  "this-month",
  "last-month",
  "this-quarter",
  "last-quarter",
  "this-year",
  "last-year",
];

const COMPARISONS: readonly PeriodComparison[] = ["previous", "year", "none"];

const toLocal = (day: string) => {
  const [y = 0, m = 1, d = 1] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/**
 * The period a whole dashboard is about, and what it is compared with. The arrows move a month,
 * a week or 30 days at a time, and the days of both periods are always written out.
 */
export function PeriodPicker({
  value,
  defaultValue = "this-month",
  comparison: givenComparison,
  defaultComparison = "previous",
  onValueChange,
  presets = PRESETS,
  custom = true,
  compare = true,
  future = false,
  today: givenToday,
  label: givenLabel,
  size = "md",
  disabled,
  className,
}: PeriodPickerProps): ReactElement {
  const words = useWords("periodPicker", periodPickerWords);
  const label = givenLabel ?? words.label;
  const settings = useFormat();
  const now = useNow();
  const today = givenToday ?? toDay(now, settings.timeZone);
  const { locale } = settings;
  const [inner, setInner] = useState(defaultValue);
  const [innerComparison, setInnerComparison] = useState(defaultComparison);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>();
  const chosen = value ?? inner;
  const comparison = compare ? (givenComparison ?? innerComparison) : "none";
  const preset = typeof chosen === "string" ? chosen : chosen.preset;
  const period: Period = typeof chosen === "string" ? presetPeriod(chosen, today, locale) : chosen;
  const compared = comparedPeriod(period, comparison, today, { locale, preset });

  const change = (next: Period, nextPreset?: PeriodPreset, nextComparison = comparison) => {
    setInner(nextPreset ?? { from: next.from, to: next.to });
    setInnerComparison(nextComparison);
    onValueChange?.({
      from: next.from,
      to: next.to,
      preset: nextPreset,
      comparison: nextComparison,
      compared: comparedPeriod(next, nextComparison, today, { locale, preset: nextPreset }),
    });
  };
  const step = (by: -1 | 1) => {
    const next = stepPeriod(period, by, today, { locale, preset });
    // Stepping back to a period with a name gives it its name again.
    const known = presets.find((each) => {
      const days = presetPeriod(each, today, locale);
      return days.from === next.from && days.to === next.to;
    });
    change(next, known);
  };

  const written = new Intl.DateTimeFormat(resolveLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const write = (days: Period) =>
    days.from === days.to
      ? written.format(Date.parse(days.from))
      : plainSpaces(written.formatRange(Date.parse(days.from), Date.parse(days.to)));
  const last = !future && period.to >= today;
  const name = preset && words[preset];
  const drafted = draft?.from && { from: draft.from, to: draft.to ?? draft.from };

  return (
    <div className={cn("flex min-w-0 flex-wrap items-center gap-2", className)}>
      <ButtonGroup attached aria-label={label} className="min-w-0 max-w-full">
        <IconButton
          icon={CaretLeft}
          label={words.before}
          variant="secondary"
          size={size}
          disabled={disabled}
          onClick={() => step(-1)}
        />
        <Popover.Root
          open={open}
          onOpenChange={(next) => {
            if (next) setDraft({ from: toLocal(period.from), to: toLocal(period.to) });
            setOpen(next);
          }}
        >
          <Popover.Trigger
            disabled={disabled}
            render={
              <Button
                variant="secondary"
                size={size}
                startIcon={<Icon icon={CalendarBlank} />}
                endIcon={<Icon icon={CaretDown} size="sm" />}
                className="min-w-0 shrink"
              />
            }
          >
            <span className="sr-only">{label}: </span>
            <span className="truncate tabular-nums">
              {name && <span className="max-sm:hidden">{name} · </span>}
              <span className={cn(name && "font-normal")}>{write(period)}</span>
            </span>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner
              side="bottom"
              align="start"
              sideOffset={4}
              collisionPadding={8}
              className="z-(--vera-z-popover)"
            >
              <Popover.Popup
                aria-label={label}
                className={cn(calendarPopupClass, "max-w-(--available-width) p-0")}
              >
                <div className="flex flex-col md:flex-row">
                  <ul
                    aria-label={words.quickChoices}
                    className={cn(
                      "m-0 flex list-none gap-1 overflow-x-auto p-2 md:flex-col",
                      custom && "border-calendar-divider max-md:border-b md:border-e",
                    )}
                  >
                    {presets.map((each) => (
                      <li key={each} className="shrink-0">
                        <button
                          type="button"
                          aria-pressed={each === preset}
                          onClick={() => {
                            change(presetPeriod(each, today, locale), each);
                            setOpen(false);
                          }}
                          className={cn(
                            "w-full cursor-pointer rounded-control px-2 py-1.5 text-start type-body-compact-01 whitespace-nowrap",
                            "outline-none hover:bg-calendar-preset-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                            each === preset &&
                              "bg-calendar-preset-selected font-medium text-calendar-preset-selected-text hover:bg-calendar-preset-selected",
                          )}
                        >
                          {words[each]}
                        </button>
                      </li>
                    ))}
                  </ul>
                  {custom && (
                    <div className="flex flex-col p-3">
                      <Calendar
                        mode="range"
                        selected={draft}
                        onSelect={setDraft}
                        defaultMonth={toLocal(period.to)}
                        disabled={future ? undefined : [{ after: toLocal(today) }]}
                        endMonth={future ? undefined : toLocal(today)}
                      />
                      <div className="mt-3 flex items-center justify-end gap-2 border-t border-calendar-divider pt-3">
                        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                          {words.cancel}
                        </Button>
                        <Button
                          size="sm"
                          disabled={!drafted}
                          onClick={() => {
                            if (!drafted) return;
                            change({ from: toDay(drafted.from), to: toDay(drafted.to) });
                            setOpen(false);
                          }}
                        >
                          {words.apply}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
        <IconButton
          icon={CaretRight}
          label={words.after}
          variant="secondary"
          size={size}
          disabled={disabled || last}
          onClick={() => step(1)}
        />
      </ButtonGroup>
      {compare && (
        <Menu>
          <MenuTrigger
            render={
              <Button
                variant="ghost"
                size={size}
                disabled={disabled}
                endIcon={<Icon icon={CaretDown} size="sm" />}
              />
            }
          >
            <span className="tabular-nums">
              {compared
                ? withNode(words.comparedWith, write(compared), "font-normal")
                : words.compare}
            </span>
          </MenuTrigger>
          <MenuContent align="start">
            <MenuRadioGroup
              value={comparison}
              onValueChange={(next) => change(period, preset, next as PeriodComparison)}
            >
              {COMPARISONS.map((each) => (
                <MenuRadioItem key={each} value={each} closeOnClick>
                  {words[each]}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      )}
    </div>
  );
}
