import { Combobox as Base } from "@base-ui/react/combobox";
import { Field as BaseField } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import { CaretDown, CheckCircle, Info } from "@phosphor-icons/react";
import { Icon, useFormat } from "@vera-ui/react";
import {
  cn,
  type InputSize,
  inputBoxStyles,
  mergeRefs,
  resolveLocale,
  useFieldContext,
  useWords,
} from "@vera-ui/react/kit";
import { type ReactElement, type Ref, useEffect, useId, useRef, useState } from "react";
import { CountryList, CountryMark, type CountryMarkLook } from "../country-picker/country-picker";
import { type CountryCode, countryOf, findCountry } from "../lib/countries";
import { type PhoneReading, phoneProblem, readPhone, readStored } from "../lib/read-phone";
import { phoneWords } from "../words";

export interface PhoneInputProps {
  /** The stored number: "+12125550123", or "+13125550123;ext=204" with an extension. */
  value?: string;
  defaultValue?: string;
  /**
   * The number to store, which is empty until it can be called, and everything Vera understood
   * about what was typed.
   */
  onValueChange?: (value: string, reading: PhoneReading | null) => void;
  /** Where numbers without a country code are from. By default the reader's own country. */
  defaultCountry?: string;
  /** Only numbers from these countries. */
  countries?: readonly string[];
  /** Countries to put first in the list. */
  suggested?: readonly string[];
  /** How countries are marked: with "letters", with a "flag", or with "both". @default "letters" */
  mark?: CountryMarkLook;
  /** Adds a place for an extension at the end of the box, for office numbers. */
  withExtension?: boolean;
  /**
   * Shows a check mark once the number can be called, and a line below when its digits are unusual.
   * Screen readers hear how it was understood. @default true
   */
  showReading?: boolean;
  /** 24, 32 or 40px tall. @default "md" */
  size?: InputSize;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Sends the stored number with a form. */
  name?: string;
  id?: string;
  /** Names it when there is no Field label. */
  "aria-label"?: string;
  /** What the browser may fill in. @default "tel" */
  autoComplete?: string;
  /** Puts the cursor in it when it appears. */
  autoFocus?: boolean;
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * One box for a country and a number, as wide as a number. People type or paste it in any style,
 * and Vera never changes what they typed: a check mark says that it was understood. Put it in a
 * Field, which then also says what is wrong when people leave the box.
 */
export function PhoneInput({
  value,
  defaultValue = "",
  onValueChange,
  defaultCountry,
  countries,
  suggested,
  mark = "letters",
  withExtension = false,
  showReading = true,
  size = "md",
  placeholder,
  disabled,
  readOnly,
  required,
  name,
  id,
  "aria-label": ariaLabel,
  autoComplete = "tel",
  autoFocus,
  className,
  ref,
}: PhoneInputProps): ReactElement {
  const field = useFieldContext();
  const words = useWords("phone", phoneWords);
  const locale = resolveLocale(useFormat().locale);
  const start = readStored(value ?? defaultValue);
  const [country, setCountry] = useState<CountryCode>(
    () => start?.country ?? findCountry(defaultCountry, locale)?.code ?? countryOf(locale) ?? "US",
  );
  const [text, setText] = useState(start?.local || start?.typed || "");
  const [extension, setExtension] = useState(start?.extension ?? "");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const given = useRef(value ?? defaultValue);
  const readingId = useId();
  const extensionId = useId();
  const styles = inputBoxStyles({ size });

  const reading = readPhone(text, country, withExtension ? extension : undefined);
  const place = findCountry(reading?.country ?? country, locale);
  const refused = Boolean(reading?.country && countries && !countries.includes(reading.country));
  const problem = refused
    ? words.notAllowed(place?.name ?? "")
    : phoneProblem(reading, place?.name, words);

  // The Field around it shows this when people leave the box, never while they type.
  useEffect(() => {
    input.current?.setCustomValidity(problem ?? "");
  }, [problem]);

  // A new number from the app takes the place of what was typed. Our own words coming back do not.
  useEffect(() => {
    if (value === undefined || value === given.current) return;
    given.current = value;
    const next = readStored(value);
    setText(next?.local || value);
    setExtension(next?.extension ?? "");
    if (next?.country) setCountry(next.country);
  }, [value]);

  const give = (typed: string, from: CountryCode, ext: string) => {
    const next = readPhone(typed, from, withExtension ? ext : undefined);
    const allowed = !next?.country || !countries || countries.includes(next.country);
    given.current = allowed ? (next?.value ?? "") : "";
    onValueChange?.(given.current, next);
  };
  const type = (typed: string) => {
    setText(typed);
    // A pasted +44 brings its own country.
    const found = readPhone(typed, country)?.country ?? country;
    setCountry(found);
    give(typed, found, extension);
  };
  const choose = (next: CountryCode | null) => {
    if (!next) return;
    // The old code would win over the country people just picked, so it goes.
    const code = findCountry(country, locale)?.dial;
    const rest = text.trim().replace(new RegExp(`^(\\+|00)\\s*${code}\\s*`), "");
    setCountry(next);
    setText(rest);
    setOpen(false);
    give(rest, next, extension);
    requestAnimationFrame(() => input.current?.focus());
  };

  const from = findCountry(country, locale);
  const done = Boolean(reading?.value) && !problem;
  const unusual = done && reading?.unusual;
  const understood = [
    [reading?.international, reading?.extension && words.withExtension(reading.extension)]
      .filter(Boolean)
      .join(" "),
    place?.name,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <div className={cn("flex w-full min-w-0 flex-col", className)}>
      {name && <input type="hidden" name={name} value={done ? reading?.value : ""} />}
      <div className={cn(styles.box(), "w-fit max-w-full ps-0")}>
        {/* The country is its own control, so it does not take the label of the number. */}
        <BaseField.Root className="contents">
          <CountryList
            value={country}
            onValueChange={choose}
            countries={countries}
            suggested={suggested}
            dial
            mark={mark}
            open={open}
            onOpenChange={setOpen}
            disabled={disabled}
            readOnly={readOnly}
          >
            <Base.Trigger
              aria-label={words.country(from?.name ?? "", from?.dial ?? "")}
              className={cn(
                "-me-2 flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-s-[calc(var(--vera-input-radius)-1px)] bg-transparent pe-2",
                size === "sm" ? "ps-2" : "ps-3",
                "text-input-affix-text tabular-nums transition-colors duration-fast-02",
                "outline-none hover:bg-input-background-hover hover:text-input-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
                "data-[disabled]:cursor-not-allowed",
              )}
            >
              <span key={country} className="block animate-pop reduced-motion:animate-none">
                <CountryMark
                  code={country}
                  mark={mark}
                  className={mark === "letters" ? "block w-auto text-input-text" : "flex"}
                />
              </span>
              +{from?.dial}
              {!readOnly && (
                <Icon
                  icon={CaretDown}
                  size={12}
                  weight="bold"
                  className="text-input-icon transition-transform duration-fast-02 in-data-[popup-open]:rotate-180"
                />
              )}
            </Base.Trigger>
          </CountryList>
        </BaseField.Root>
        <span aria-hidden="true" className="h-4 w-px shrink-0 bg-border-subtle-02" />
        <BaseInput
          ref={mergeRefs(input, ref)}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          aria-label={ariaLabel}
          aria-describedby={showReading ? readingId : undefined}
          placeholder={placeholder}
          value={text}
          onValueChange={(next) => type(next)}
          disabled={disabled}
          readOnly={readOnly}
          required={required ?? field.required}
          className={cn(styles.input(), "flex-initial tabular-nums")}
          // As wide as a phone number, and wider for a long one.
          style={{ width: `${Math.max(15, text.length + 1)}ch` }}
        />
        {withExtension && (
          <BaseField.Root className="contents">
            <label htmlFor={extensionId} aria-hidden="true" className={styles.affix()}>
              {words.extensionShort}
            </label>
            <BaseInput
              id={extensionId}
              aria-label={words.extension}
              inputMode="numeric"
              autoComplete="tel-extension"
              value={extension}
              onValueChange={(next) => {
                setExtension(next);
                give(text, country, next);
              }}
              disabled={disabled}
              readOnly={readOnly}
              className={cn(styles.input(), "flex-none tabular-nums")}
              style={{ width: `${Math.max(3, extension.length) + 1}ch` }}
            />
          </BaseField.Root>
        )}
        {/* Its place is always there, so the box keeps its width when the number is complete. */}
        {showReading && (
          <Icon
            icon={unusual ? Info : CheckCircle}
            size="sm"
            weight="fill"
            className={cn(
              "shrink-0 transition-[opacity,scale] duration-fast-02 reduced-motion:transition-none",
              unusual ? "text-support-warning-icon" : "text-support-success-icon",
              !done && "scale-75 opacity-0",
            )}
          />
        )}
      </div>
      {showReading && (
        <div
          id={readingId}
          aria-live="polite"
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-moderate-01 ease-productive-standard reduced-motion:transition-none",
            unusual ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="relative overflow-hidden">
            {done && <p className="sr-only">{understood}</p>}
            {unusual && (
              <p className="pt-1.5 type-helper-01 text-text-secondary">{words.unusual}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
