import { Popover } from "@base-ui/react/popover";
import { CalendarBlank, CaretDown } from "@phosphor-icons/react";
import {
  endOfMonth,
  endOfQuarter,
  endOfYear,
  format as formatDate,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  startOfYear,
  subDays,
  subMonths,
  subQuarters,
} from "date-fns";
import { type ReactElement, useMemo, useState } from "react";
import type { DateRange, Matcher } from "react-day-picker";
import { Button } from "../button/button";
import { Calendar } from "../calendar/calendar";
import { calendarPopupClass } from "../date-picker/date-picker";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { type InputSize, inputBoxStyles } from "../lib/input-styles";
import { plainSpaces, resolveLocale } from "../lib/locale";
import { useMediaQuery } from "../lib/media";
import { useWords } from "../lib/use-words";
import { pickerTriggerClass } from "../select/select";
import { dateRangePickerWords } from "./words";

export type { DateRange };

export interface DateRangePreset {
  /** In Title Case: "Last 7 Days". */
  label: string;
  /** Works the range out when chosen, so "Today" is always today. */
  range: () => DateRange;
}

const today = () => startOfDay(new Date());

/** The ready-made presets: the word for each one, and its range. */
const PRESETS = [
  ["today", () => ({ from: today(), to: today() })],
  ["yesterday", () => ({ from: subDays(today(), 1), to: subDays(today(), 1) })],
  ["last7Days", () => ({ from: subDays(today(), 6), to: today() })],
  ["last30Days", () => ({ from: subDays(today(), 29), to: today() })],
  ["thisMonth", () => ({ from: startOfMonth(today()), to: today() })],
  [
    "lastMonth",
    () => ({
      from: startOfMonth(subMonths(today(), 1)),
      to: endOfMonth(subMonths(today(), 1)),
    }),
  ],
  ["thisQuarter", () => ({ from: startOfQuarter(today()), to: today() })],
  [
    "lastQuarter",
    () => ({
      from: startOfQuarter(subQuarters(today(), 1)),
      to: endOfQuarter(subQuarters(today(), 1)),
    }),
  ],
  ["thisYear", () => ({ from: startOfYear(today()), to: today() })],
  [
    "lastYear",
    () => ({
      from: startOfYear(subDays(startOfYear(today()), 1)),
      to: endOfYear(subDays(startOfYear(today()), 1)),
    }),
  ],
] as const satisfies readonly (readonly [keyof typeof dateRangePickerWords, () => DateRange])[];

/**
 * Presets for reports and dashboards. Pass your own `presets` to change or extend them. In the
 * picker, these follow the language of the app.
 */
export const defaultDatePresets: DateRangePreset[] = PRESETS.map(([word, range]) => ({
  label: dateRangePickerWords[word],
  range,
}));

const sameRange = (a?: DateRange | null, b?: DateRange | null) =>
  Boolean(a?.from && b?.from && a.to && b.to && isSameDay(a.from, b.from) && isSameDay(a.to, b.to));

export interface DateRangePickerProps {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called when Apply is pressed with a full range. */
  onValueChange?: (range: DateRange | null) => void;
  /** Quick choices beside the calendar. Pass `[]` for none. */
  presets?: readonly DateRangePreset[];
  /** The language for month names and date order. @default the FormatProvider's, else the page's */
  locale?: string;
  /**
   * How the chosen dates show on the button, in date-fns tokens. By default the browser writes
   * the range in the locale's style with the month in full and nothing repeated:
   * "1–December 21, 2026", or "December 1 – 21, 2026" in the US.
   */
  format?: string;
  /** @default "Choose Dates" */
  placeholder?: string;
  min?: Date;
  max?: Date;
  disabledDays?: Matcher | Matcher[];
  /** @default "md" */
  size?: InputSize;
  disabled?: boolean;
  /** The dates are sent with the form as `<name>From` and `<name>To` (YYYY-MM-DD). */
  name?: string;
  id?: string;
  "aria-label"?: string;
  /** @default "Apply" */
  applyLabel?: string;
  /** @default "Cancel" */
  cancelLabel?: string;
  className?: string;
}

/**
 * A from-and-to range for reports and filters, with presets such as "Last 7 Days" beside a
 * two-month calendar (one month on phones). Nothing changes until Apply, so a half-picked
 * range never reloads a dashboard.
 */
export function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  presets = defaultDatePresets,
  locale: localeProp,
  format,
  placeholder: ownPlaceholder,
  min,
  max,
  disabledDays,
  size = "md",
  disabled,
  name,
  id,
  "aria-label": ariaLabel,
  applyLabel,
  cancelLabel,
  className,
}: DateRangePickerProps): ReactElement {
  const words = useWords("dateRangePicker", dateRangePickerWords);
  const placeholder = ownPlaceholder ?? words.placeholder;
  const [inner, setInner] = useState<DateRange | null>(defaultValue);
  const range = value !== undefined ? value : inner;
  const [draft, setDraft] = useState<DateRange | undefined>(range ?? undefined);
  const [open, setOpen] = useState(false);
  const wide = useMediaQuery("(min-width: 42rem)");
  const box = inputBoxStyles({ size });

  const settings = useFormat();
  const locale = resolveLocale(localeProp ?? settings.locale);
  const long = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "long" }), [locale]);
  const label = (r?: DateRange | null) => {
    if (!r?.from) return "";
    if (!r.to || isSameDay(r.from, r.to))
      return format ? formatDate(r.from, format) : long.format(r.from);
    if (format) return `${formatDate(r.from, format)} – ${formatDate(r.to, format)}`;
    return plainSpaces(long.formatRange(r.from, r.to));
  };
  const nameOf = (preset: DateRangePreset) => {
    const word = PRESETS[defaultDatePresets.indexOf(preset)]?.[0];
    return word ? words[word] : preset.label;
  };
  const activePreset = presets.find((preset) => sameRange(preset.range(), range));
  const draftPreset = presets.find((preset) => sameRange(preset.range(), draft));

  const apply = () => {
    const next = draft?.from ? { from: draft.from, to: draft.to ?? draft.from } : null;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    setOpen(false);
  };

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(range ?? undefined);
        setOpen(next);
      }}
    >
      <Popover.Trigger
        id={id}
        disabled={disabled}
        className={cn(box.box(), pickerTriggerClass, "w-auto min-w-64 justify-between", className)}
      >
        {/* The name comes from the visible text, with the label in front for screen readers. */}
        {ariaLabel && <span className="sr-only">{ariaLabel}: </span>}
        <span className={box.icon()}>
          <Icon icon={CalendarBlank} />
        </span>
        <span
          className={cn("flex-1 truncate tabular-nums", !range?.from && "text-input-placeholder")}
        >
          {activePreset ? (
            <>
              <span className="font-medium">{nameOf(activePreset)}</span>
              <span className="text-input-affix-text"> · {label(range)}</span>
            </>
          ) : (
            label(range) || placeholder
          )}
        </span>
        <span
          className={cn(
            box.icon(),
            "transition-transform duration-fast-02 in-data-[popup-open]:rotate-180",
          )}
        >
          <Icon icon={CaretDown} />
        </span>
      </Popover.Trigger>
      {name && (
        <>
          <input
            type="hidden"
            name={`${name}From`}
            value={range?.from ? formatDate(range.from, "yyyy-MM-dd") : ""}
          />
          <input
            type="hidden"
            name={`${name}To`}
            value={range?.to ? formatDate(range.to, "yyyy-MM-dd") : ""}
          />
        </>
      )}
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-(--vera-z-popover)"
        >
          <Popover.Popup
            aria-label={ariaLabel ?? placeholder}
            className={cn(calendarPopupClass, "max-w-(--available-width) p-0")}
          >
            <div className="flex flex-col md:flex-row">
              {presets.length > 0 && (
                <ul
                  aria-label={words.presets}
                  className="m-0 flex list-none gap-1 overflow-x-auto border-calendar-divider p-2 max-md:border-b md:w-40 md:flex-col md:border-e"
                >
                  {presets.map((preset) => {
                    const selected = preset === draftPreset;
                    return (
                      <li key={preset.label} className="shrink-0">
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setDraft(preset.range())}
                          className={cn(
                            "w-full cursor-pointer rounded-control px-2 py-1.5 text-start type-body-compact-01 whitespace-nowrap",
                            "outline-none hover:bg-calendar-preset-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                            selected &&
                              "bg-calendar-preset-selected font-medium text-calendar-preset-selected-text hover:bg-calendar-preset-selected",
                          )}
                        >
                          {nameOf(preset)}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="flex flex-col p-3">
                <Calendar
                  mode="range"
                  selected={draft}
                  onSelect={setDraft}
                  numberOfMonths={wide ? 2 : 1}
                  defaultMonth={
                    draft?.from
                      ? wide && draft.to && draft.from.getMonth() === draft.to.getMonth()
                        ? subMonths(draft.from, 1)
                        : draft.from
                      : undefined
                  }
                  disabled={[
                    ...(min ? [{ before: min }] : []),
                    ...(max ? [{ after: max }] : []),
                    ...(disabledDays ? [disabledDays].flat() : []),
                  ]}
                  startMonth={min}
                  endMonth={max}
                />
                <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-calendar-divider pt-3">
                  <span
                    className="me-auto type-helper-01 tabular-nums text-text-secondary"
                    aria-live="polite"
                  >
                    {label(draft)}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                    {cancelLabel ?? words.cancel}
                  </Button>
                  <Button size="sm" disabled={!draft?.from} onClick={apply}>
                    {applyLabel ?? words.apply}
                  </Button>
                </div>
              </div>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
