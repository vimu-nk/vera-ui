import { Field as BaseField } from "@base-ui/react/field";
import { Popover } from "@base-ui/react/popover";
import { CalendarBlank } from "@phosphor-icons/react";
import { format as formatDate, isValid, parse, startOfDay } from "date-fns";
import {
  type ReactElement,
  type Ref,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Matcher } from "react-day-picker";
import { Button } from "../button/button";
import { Calendar } from "../calendar/calendar";
import { useFieldContext } from "../field/field";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { type InputSize, inputActionStyles, inputBoxStyles } from "../lib/input-styles";
import { resolveLocale } from "../lib/locale";
import { mergeRefs } from "../lib/refs";
import { useWords } from "../lib/use-words";
import { popupMotion } from "../tooltip/tooltip";
import { datePickerWords } from "./words";

/** Month names, written or short, in either order. Tried after the numeric formats. */
const WORD_FORMATS = [
  "d MMM yyyy",
  "d MMMM yyyy",
  "MMM d, yyyy",
  "MMMM d, yyyy",
  "MMM d yyyy",
  "MMMM d yyyy",
];

/** The numeric formats people also type, in the same day and month order as `pattern`. */
function fallbacksFor(pattern: string): string[] {
  if (/^y/i.test(pattern)) return ["yyyy-M-d", "yyyy/M/d", "yyyy.M.d", "d/M/yyyy"];
  if (/^M/.test(pattern)) return ["M/d/yyyy", "M-d-yyyy", "M.d.yyyy", "yyyy-MM-dd", "MMddyyyy"];
  return ["d/M/yyyy", "d-M-yyyy", "d.M.yyyy", "yyyy-MM-dd", "ddMMyyyy"];
}

/** Reads a typed date in the given format or a common alternative. Returns null when it is not a date. */
export function parseDate(text: string, pattern: string): Date | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  for (const candidate of [pattern, ...fallbacksFor(pattern), ...WORD_FORMATS]) {
    const date = parse(trimmed, candidate, new Date());
    if (isValid(date) && date.getFullYear() > 999) return startOfDay(date);
  }
  return null;
}

/**
 * The numeric date format for a locale, in date-fns tokens: "MM/dd/yyyy" for en-US,
 * "MM/dd/yyyy" for en-US, "dd.MM.yyyy" for de, "yyyy-MM-dd" for sv.
 */
export function dateFormatFor(locale: string): string {
  try {
    const parts = new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).formatToParts(new Date(2026, 11, 21));
    const token = { day: "dd", month: "MM", year: "yyyy" } as Record<string, string>;
    return parts
      .map((part) =>
        part.type === "literal" ? part.value.trim() || " " : (token[part.type] ?? ""),
      )
      .join("");
  } catch {
    return "MM/dd/yyyy";
  }
}

/** The overlay that holds a calendar: a card under the field. */
export const calendarPopupClass = cn(
  "rounded-overlay border border-listbox-border bg-calendar-background p-3 shadow-overlay outline-none",
  popupMotion,
);

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  /** Called with the date, or with null while the typed text is not a date that can be chosen. */
  onValueChange?: (date: Date | null) => void;
  /**
   * The language that sets the order of day, month and year ("en-US" types 12/21/2026, "en-GB"
   * 21/12/2026) and the month names. @default the FormatProvider's, else the page's
   */
  locale?: string;
  /** How dates are typed, in date-fns tokens. @default the locale's numeric format */
  format?: string;
  /**
   * How a chosen date is shown while the field is not being edited. The month written out
   * ("December 21, 2026") leaves no doubt about which number is the day. `false` keeps the
   * typed format. @default { dateStyle: "long" }
   */
  displayFormat?: Intl.DateTimeFormatOptions | false;
  /** @default the format in capitals, such as "MM/DD/YYYY" */
  placeholder?: string;
  /** The earliest date that can be chosen. */
  min?: Date;
  /** The latest date that can be chosen. */
  max?: Date;
  /** Days that cannot be chosen, such as weekends: `{ dayOfWeek: [0, 6] }`. */
  disabledDays?: Matcher | Matcher[];
  /** @default "md" */
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** The date is sent with the form as YYYY-MM-DD under this name. */
  name?: string;
  id?: string;
  "aria-label"?: string;
  /** The id of the words that name it. Wins over the label of a Field. */
  "aria-labelledby"?: string;
  /** Shown when the typed text is not a date. Gets an example in the right format. */
  invalidText?: (example: string) => string;
  /** Shown when the date is outside `min` and `max`. */
  outOfRangeText?: string;
  /** @default "Choose Date" */
  openLabel?: string;
  /** @default "Today" */
  todayLabel?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * A date you can type or pick. Typing is fastest for dates people know, such as a date of
 * birth; the calendar helps with dates near today. Typed dates are checked as you leave the
 * field, with an example of the expected format.
 */
export function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  locale: localeProp,
  format: formatProp,
  displayFormat = { dateStyle: "long" },
  placeholder,
  min,
  max,
  disabledDays,
  size = "md",
  disabled,
  readOnly,
  required,
  name,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  invalidText,
  outOfRangeText,
  openLabel: ownOpen,
  todayLabel,
  className,
  ref,
}: DatePickerProps): ReactElement {
  const words = useWords("datePicker", datePickerWords);
  const openLabel = ownOpen ?? words.choose;
  const field = useFieldContext();
  const settings = useFormat();
  const locale = resolveLocale(localeProp ?? settings.locale);
  const format = useMemo(() => formatProp ?? dateFormatFor(locale), [formatProp, locale]);
  const long = displayFormat ? new Intl.DateTimeFormat(locale, displayFormat) : null;
  const [inner, setInner] = useState<Date | null>(defaultValue);
  const date = value !== undefined ? value : inner;
  const [editing, setEditing] = useState(false);
  const show = (d: Date | null) => (d ? formatDate(d, format) : "");
  const [text, setText] = useState(() => show(date));
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const box = inputBoxStyles({ size });
  const example = formatDate(new Date(), format);
  const nameOf = (d: Date) => long?.format(d) ?? formatDate(d, format);
  const shownPlaceholder = placeholder ?? words.placeholder(format);
  // Every month (and weekday, when shown) at its widest, so no date is ever cut off.
  const sizers = [
    ...new Set([
      shownPlaceholder,
      formatDate(new Date(2026, 11, 28), format),
      ...(long
        ? Array.from({ length: 12 * 7 }, (_, i) =>
            long.format(new Date(2026, Math.floor(i / 7), 22 + (i % 7))),
          )
        : []),
    ]),
  ];

  const outOfRange = (d: Date) => (min && d < startOfDay(min)) || (max && d > startOfDay(max));
  /** The date in the text, or null when it is not a date or outside the limits. */
  const read = (typed: string) => {
    const parsed = parseDate(typed, format);
    return parsed && !outOfRange(parsed) ? parsed : null;
  };

  // Keep the text in step when the value changes from outside. Text that gives no date stays, so
  // people see what they typed and what is wrong with it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only react to the value itself.
  useEffect(() => {
    if ((read(text)?.getTime() ?? null) !== (date?.getTime() ?? null)) setText(show(date));
  }, [date?.getTime()]);

  // The browser selects the text when people get here with Tab, and loses that when the text
  // changes to the typing format. A click puts the caret where people want it.
  const pressed = useRef(false);
  useLayoutEffect(() => {
    if (editing && !pressed.current) inputRef.current?.select();
  }, [editing]);

  const check = (next: string) => {
    const input = inputRef.current;
    if (!input) return;
    const parsed = parseDate(next, format);
    let message = "";
    if (next.trim() && !parsed) message = (invalidText ?? words.invalid)(example);
    else if (parsed && outOfRange(parsed))
      message =
        outOfRangeText ??
        (min && max
          ? words.outside(nameOf(min), nameOf(max))
          : min
            ? words.tooEarly(nameOf(min))
            : words.tooLate(nameOf(max as Date)));
    input.setCustomValidity(message);
  };

  const commit = (next: Date | null) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const pick = (d: Date | undefined) => {
    const next = d ?? null;
    setText(show(next));
    commit(next);
    inputRef.current?.setCustomValidity("");
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <div ref={boxRef} className={cn(box.box(), "w-fit max-w-full pe-1", className)}>
        {/* The field is as wide as its longest possible date, plus a little headroom: the
            hidden copies below share one grid cell with the input and set its width. */}
        <span className="inline-grid h-full min-w-0 grow self-stretch [&>*]:[grid-area:1/1]">
          {sizers.map((text) => (
            <span
              key={text}
              aria-hidden="true"
              className="invisible h-0 overflow-hidden whitespace-pre pe-1.5 tabular-nums"
            >
              {text}
            </span>
          ))}
          <BaseField.Control
            ref={mergeRefs(inputRef, ref)}
            id={id}
            aria-label={ariaLabel}
            {...(labelledBy && { "aria-labelledby": labelledBy })}
            value={
              !editing &&
              long &&
              date &&
              parseDate(text, format)?.getTime() === startOfDay(date).getTime()
                ? long.format(date)
                : text
            }
            disabled={disabled}
            readOnly={readOnly}
            required={required ?? field.required}
            placeholder={shownPlaceholder}
            onPointerDown={() => {
              pressed.current = true;
            }}
            onFocus={() => setEditing(true)}
            inputMode="numeric"
            autoComplete="off"
            onValueChange={(next) => {
              setText(next);
              check(next);
              const found = read(next);
              if ((found?.getTime() ?? null) !== (date?.getTime() ?? null)) commit(found);
            }}
            onBlur={() => {
              setEditing(false);
              pressed.current = false;
              const parsed = parseDate(text, format);
              if (parsed) setText(show(parsed));
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" && event.altKey) {
                event.preventDefault();
                setOpen(true);
              }
            }}
            size={1}
            className={cn(box.input(), "w-full tabular-nums")}
          />
        </span>
        <Popover.Trigger
          disabled={disabled || readOnly}
          aria-label={openLabel}
          className={inputActionStyles({ size })}
        >
          <Icon icon={CalendarBlank} />
        </Popover.Trigger>
        {name && (
          <input type="hidden" name={name} value={date ? formatDate(date, "yyyy-MM-dd") : ""} />
        )}
      </div>
      <Popover.Portal>
        <Popover.Positioner
          anchor={boxRef}
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-(--vera-z-popover)"
        >
          <Popover.Popup
            aria-label={openLabel}
            initialFocus={() =>
              document.querySelector<HTMLElement>(
                "[data-vera-calendar] [data-selected] button, [data-vera-calendar] [data-today] button",
              ) ?? true
            }
            finalFocus={inputRef}
            className={calendarPopupClass}
          >
            <div data-vera-calendar="">
              <Calendar
                mode="single"
                selected={date ?? undefined}
                defaultMonth={date ?? undefined}
                onSelect={pick}
                disabled={[
                  ...(min ? [{ before: min }] : []),
                  ...(max ? [{ after: max }] : []),
                  ...(disabledDays ? [disabledDays].flat() : []),
                ]}
                startMonth={min ?? new Date(new Date().getFullYear() - 100, 0)}
                endMonth={max ?? new Date(new Date().getFullYear() + 10, 11)}
                captionLayout="dropdown"
              />
            </div>
            <div className="mt-3 flex justify-end border-t border-calendar-divider pt-3">
              <Button
                variant="ghost"
                size="sm"
                disabled={outOfRange(startOfDay(new Date())) || undefined}
                onClick={() => pick(startOfDay(new Date()))}
              >
                {todayLabel ?? words.today}
              </Button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
