import { Field as BaseField } from "@base-ui/react/field";
import { Clock } from "@phosphor-icons/react";
import { type ReactElement, type Ref, useEffect, useMemo, useRef, useState } from "react";
import { useFieldContext } from "../field/field";
import { useFormat } from "../formatted-value/format-provider";
import { Icon } from "../icon/icon";
import { cn } from "../lib/cn";
import { type InputSize, inputActionStyles, inputBoxStyles } from "../lib/input-styles";
import { hourCycleOf } from "../lib/locale";
import { PickerMenu } from "../lib/picker-menu";
import { mergeRefs } from "../lib/refs";
import { useWords } from "../lib/use-words";
import { timeInputWords } from "./words";

type Period = "AM" | "PM";

/**
 * Reads a typed time such as "930", "9:30", "21.30" or "9:30 pm" into minutes after midnight.
 * In 12-hour mode a time without am or pm uses `period`.
 */
export function parseTime(text: string, hourCycle: 12 | 24, period: Period = "AM"): number | null {
  const cleaned = text.trim().toLowerCase().replace(/\s+/g, "");
  if (!cleaned) return null;
  const match = /^(\d{1,2})(?:[:.h]?(\d{2}))?(am|pm|a|p)?$/.exec(cleaned);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = match[2] ? Number(match[2]) : 0;
  const suffix = match[3]?.startsWith("p") ? "PM" : match[3] ? "AM" : null;
  if (minutes > 59) return null;
  if (hourCycle === 12 || suffix) {
    if (hours < 1 || hours > 12) {
      if (!(hourCycle === 12 && !suffix && hours >= 13 && hours <= 23)) return null;
      // Someone typed 24-hour time into a 12-hour field: accept it.
      return hours * 60 + minutes;
    }
    const p = suffix ?? period;
    if (hours === 12) hours = 0;
    if (p === "PM") hours += 12;
  } else if (hours > 23) return null;
  return hours * 60 + minutes;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** Minutes after midnight to "HH:mm". */
export const toTimeString = (minutes: number) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const fromTimeString = (value: string | null | undefined) => {
  if (!value) return null;
  const [h, m] = value.split(":").map(Number);
  return h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)
    ? null
    : h * 60 + m;
};

export interface TimeInputProps {
  /** The time as "HH:mm" in 24-hour form, whatever is shown. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with the time, or with null while the typed text is not a time. */
  onValueChange?: (value: string | null) => void;
  /** 12 shows an AM and PM switch. @default the FormatProvider's, else the language's own */
  hourCycle?: 12 | 24;
  /** @default "md" */
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** The time is sent with the form as "HH:mm" under this name. */
  name?: string;
  id?: string;
  "aria-label"?: string;
  /** The id of the words that name it. Wins over the label of a Field. */
  "aria-labelledby"?: string;
  /** @default (example) => `Enter a time like ${example}.` */
  invalidText?: (example: string) => string;
  /** Minutes between the times in the list. `false` hides the list button. @default 30 */
  step?: number | false;
  /** The earliest time in the list, as "HH:mm". Typed times are not limited. @default "00:00" */
  listStart?: string;
  /** The latest time in the list, as "HH:mm". @default "23:59" */
  listEnd?: string;
  /** @default "Choose Time" */
  listLabel?: string;
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * A time for a shift, a meeting or a delivery slot. Type it ("930", "9.30", "2:30 pm") or pick
 * it from a list in steps of 30 minutes. In 12-hour mode an AM and PM switch sits in the field.
 */
export function TimeInput({
  value,
  defaultValue = null,
  onValueChange,
  hourCycle: cycle,
  size = "md",
  disabled,
  readOnly,
  required,
  name,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  invalidText,
  step = 30,
  listStart = "00:00",
  listEnd = "23:59",
  listLabel: ownLabel,
  className,
  ref,
}: TimeInputProps): ReactElement {
  const words = useWords("timeInput", timeInputWords);
  const listLabel = ownLabel ?? words.choose;
  const field = useFieldContext();
  const { locale } = useFormat();
  const hourCycle = useMemo(() => cycle ?? hourCycleOf(locale), [cycle, locale]);
  const [inner, setInner] = useState<string | null>(defaultValue);
  const current = value !== undefined ? value : inner;
  const minutes = fromTimeString(current);
  const [period, setPeriod] = useState<Period>(minutes !== null && minutes >= 720 ? "PM" : "AM");
  const show = (m: number | null) => {
    if (m === null) return "";
    if (hourCycle === 24) return toTimeString(m);
    // 12-hour times are written without a leading zero, as people write them: 9:30, not 9:30 AM.
    const h = Math.floor(m / 60) % 12 || 12;
    return `${h}:${pad(m % 60)}`;
  };
  const [text, setText] = useState(() => show(minutes));
  const inputRef = useRef<HTMLInputElement>(null);
  const box = inputBoxStyles({ size });
  const example = hourCycle === 24 ? "14:30" : "2:30";
  const label12 = (m: number) => `${show(m)} ${m >= 720 ? words.pm : words.am}`;
  const options: { value: string; label: string }[] = [];
  if (step) {
    const last = fromTimeString(listEnd) ?? 1439;
    for (let m = fromTimeString(listStart) ?? 0; m <= last; m += step)
      options.push({
        value: toTimeString(m),
        label: hourCycle === 24 ? toTimeString(m) : label12(m),
      });
  }
  // The list opens on the chosen time, or on the nearest step when the time is between steps.
  const listValue =
    minutes === null || !step
      ? null
      : toTimeString(Math.min(Math.round(minutes / step) * step, 1439 - (1439 % step)));

  // biome-ignore lint/correctness/useExhaustiveDependencies: follow outside changes to the value only.
  useEffect(() => {
    if (parseTime(text, hourCycle, period) !== minutes) {
      setText(show(minutes));
      if (minutes !== null) setPeriod(minutes >= 720 ? "PM" : "AM");
    }
  }, [current]);

  const commit = (m: number | null) => {
    const next = m === null ? null : toTimeString(m);
    if (next === current) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  const read = (next: string, p: Period) => {
    const parsed = parseTime(next, hourCycle, p);
    inputRef.current?.setCustomValidity(
      next.trim() && parsed === null ? (invalidText ?? words.invalid)(example) : "",
    );
    commit(parsed);
    return parsed;
  };

  return (
    <div className={cn(box.box(), "w-fit max-w-full gap-1.5 pe-1", className)}>
      <BaseField.Control
        ref={mergeRefs(inputRef, ref)}
        id={id}
        aria-label={ariaLabel}
        {...(labelledBy && { "aria-labelledby": labelledBy })}
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        required={required ?? field.required}
        placeholder={hourCycle === 24 ? words.placeholder24 : words.placeholder12}
        inputMode="numeric"
        autoComplete="off"
        onValueChange={(next) => {
          setText(next);
          const suffix = /([ap])m?\s*$/i.exec(next);
          if (suffix && hourCycle === 12) setPeriod(suffix[1]?.toLowerCase() === "p" ? "PM" : "AM");
          read(next, period);
        }}
        onBlur={() => {
          const parsed = parseTime(text, hourCycle, period);
          if (parsed !== null) {
            setText(show(parsed));
            if (hourCycle === 12) setPeriod(parsed >= 720 ? "PM" : "AM");
          }
        }}
        // As wide as "12:30", whose colon is narrow, and wider while people type "2:30 pm".
        // Browsers before June 2026 may not know `field-sizing`. They keep six digits.
        className={cn(
          box.input(),
          "w-[6ch] flex-[1_0_auto] tabular-nums",
          "supports-[field-sizing:content]:field-sizing-content supports-[field-sizing:content]:w-auto supports-[field-sizing:content]:min-w-[4.5ch]",
        )}
      />
      {hourCycle === 12 && (
        <fieldset
          aria-label={words.amOrPm}
          className="m-0 flex h-6 min-w-0 shrink-0 rounded-control border-0 bg-segmented-track p-0.5"
        >
          {(["AM", "PM"] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              disabled={disabled || readOnly}
              onClick={() => {
                setPeriod(p);
                read(text, p);
              }}
              className={cn(
                "flex cursor-pointer items-center rounded-[calc(var(--vera-radius-control)-2px)] px-1.5 type-label-01 text-segmented-text",
                "outline-none focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed",
                "aria-pressed:bg-segmented-thumb aria-pressed:font-medium aria-pressed:text-segmented-text-selected aria-pressed:shadow-raised",
              )}
            >
              {p === "AM" ? words.am : words.pm}
            </button>
          ))}
        </fieldset>
      )}
      {step && (
        <PickerMenu
          label={listLabel}
          disabled={disabled || readOnly}
          align="end"
          options={options}
          value={listValue}
          onValueChange={(next) => {
            const m = fromTimeString(next);
            if (m === null) return;
            setText(show(m));
            if (hourCycle === 12) setPeriod(m >= 720 ? "PM" : "AM");
            inputRef.current?.setCustomValidity("");
            commit(m);
          }}
          trigger={
            <button type="button" aria-label={listLabel} className={inputActionStyles({ size })}>
              <Icon icon={Clock} />
            </button>
          }
        />
      )}
      {name && <input type="hidden" name={name} value={current ?? ""} />}
    </div>
  );
}
