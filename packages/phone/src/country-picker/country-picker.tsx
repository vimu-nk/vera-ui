import { Combobox as Base } from "@base-ui/react/combobox";
import { CaretDown, Check, MagnifyingGlass } from "@phosphor-icons/react";
import { Icon, useFormat } from "@vera-ui/react";
import {
  cn,
  type InputSize,
  inputBoxStyles,
  listboxStyles,
  pickerTriggerClass,
  resolveLocale,
  useFieldContext,
  useWords,
} from "@vera-ui/react/kit";
import { type ReactElement, type ReactNode, useId, useMemo, useState } from "react";
import {
  allCountries,
  type Country,
  type CountryCode,
  findCountry,
  searchCountries,
} from "../lib/countries";
import { useFlags } from "../lib/use-flags";
import { phoneWords } from "../words";

/** How a country is marked: with its two letters, with its flag, or with both. */
export type CountryMarkLook = "letters" | "flag" | "both";

/**
 * A small mark for a country. Letters are sharp at any size, can be typed, and nobody argues
 * about them. Flags are found faster in a long list, and are downloaded only when they are used.
 */
export function CountryMark({
  code,
  mark = "letters",
  className,
}: {
  /** Two letters, such as "GB". */
  code: string;
  /** @default "letters" */
  mark?: CountryMarkLook;
  className?: string;
}): ReactElement {
  const flags = useFlags(mark !== "letters");
  const Flag = flags?.[code as keyof typeof flags];
  // Letters take the place of a flag that doesn't exist or didn't arrive.
  if (mark !== "letters" && (Flag || flags === undefined))
    return (
      <span
        aria-hidden="true"
        className={cn("inline-flex shrink-0 items-center gap-2 leading-none", className)}
      >
        <span className="block h-4 w-6 overflow-hidden rounded-[2px] bg-layer-02 ring-1 ring-border-subtle-01">
          {Flag && <Flag className="block size-full" />}
        </span>
        {mark === "both" && (
          <span className="w-5 font-condensed text-[13px] font-semibold tracking-[0.04em] text-text-primary">
            {code}
          </span>
        )}
      </span>
    );
  return (
    <span
      aria-hidden="true"
      className={cn(
        // A column of its own width, so the names below each other line up.
        "inline-block w-6 shrink-0 text-start text-text-secondary",
        className,
      )}
    >
      {code}
    </span>
  );
}

interface Group {
  value: string;
  items: Country[];
}

export interface CountryListProps {
  value: string | null;
  onValueChange: (code: CountryCode | null) => void;
  /** Only these countries. */
  countries?: readonly string[];
  /** These come first, for the countries your people use most. */
  suggested?: readonly string[];
  /** The button that opens the list, as a Base UI trigger. */
  children: ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  /** Shows +44 at the end of each row. */
  dial: boolean;
  mark?: CountryMarkLook;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** The searchable list behind Country Picker and Phone Input. */
export function CountryList({
  value,
  onValueChange,
  countries,
  suggested,
  children,
  dial,
  mark,
  ...root
}: CountryListProps): ReactElement {
  const words = useWords("phone", phoneWords);
  const locale = resolveLocale(useFormat().locale);
  const [query, setQuery] = useState("");
  const searchId = useId();
  const styles = listboxStyles();
  const all = useMemo(() => {
    const list = allCountries(locale);
    return countries ? list.filter(({ code }) => countries.includes(code)) : list;
  }, [locale, countries]);
  const groups = useMemo((): Group[] => {
    if (query.trim()) return [{ value: "", items: [...searchCountries(all, query)] }];
    const first = (suggested ?? []).flatMap((code) => all.find((each) => each.code === code) ?? []);
    const rest = all.filter((each) => !first.includes(each));
    if (!first.length || !rest.length) return [{ value: "", items: [...all] }];
    return [
      { value: words.suggested, items: first },
      { value: words.allCountries, items: rest },
    ];
  }, [all, query, suggested, words]);
  const chosen = findCountry(value, locale) ?? null;
  return (
    <Base.Root
      {...root}
      items={groups.filter((group) => group.items.length > 0)}
      value={chosen}
      onValueChange={(next: Country | null) => onValueChange(next?.code ?? null)}
      inputValue={query}
      onInputValueChange={setQuery}
      itemToStringLabel={(country: Country) => country.name}
      itemToStringValue={(country: Country) => country.code}
      isItemEqualToValue={(a: Country, b: Country) => a.code === b.code}
      // The best match comes first, so the list is already searched and put in order.
      filter={null}
      autoHighlight
      onOpenChangeComplete={(open) => {
        if (!open) setQuery("");
      }}
    >
      {children}
      <Base.Portal>
        <Base.Positioner
          align="start"
          sideOffset={4}
          collisionPadding={8}
          className="z-(--vera-z-popover) outline-none"
        >
          <Base.Popup
            aria-label={words.countries}
            className={cn(
              styles.popup(),
              // As wide as the field. The button in a phone number is too narrow for names.
              "flex w-(--anchor-width) max-w-[calc(100vw-1rem)] min-w-72 flex-col overflow-hidden p-0",
            )}
          >
            <div className="flex h-control-lg shrink-0 items-center gap-2 border-b border-listbox-border px-3 text-input-icon">
              <Icon icon={MagnifyingGlass} size="sm" />
              <span id={searchId} className="sr-only">
                {words.search}
              </span>
              {/* Named by its own words, or a Field around the picker would name it twice. */}
              <Base.Input
                aria-labelledby={searchId}
                placeholder={dial ? words.searchHintDial : words.searchHint}
                className="h-full min-w-0 flex-1 bg-transparent type-body-compact-01 text-input-text outline-none placeholder:text-input-placeholder pointer-coarse:type-body-compact-02"
              />
            </div>
            <Base.Empty className={cn(styles.empty(), "px-3 empty:hidden")}>
              {words.noMatch(query.trim())}
            </Base.Empty>
            <Base.List className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 empty:hidden">
              {(group: Group) => (
                <Base.Group key={group.value} items={group.items}>
                  {group.value && (
                    <Base.GroupLabel className={styles.groupLabel()}>{group.value}</Base.GroupLabel>
                  )}
                  <Base.Collection>
                    {(country: Country) => (
                      <Base.Item key={country.code} value={country} className={styles.item()}>
                        <CountryMark code={country.code} mark={mark} />
                        <span className="min-w-0 flex-1 truncate">{country.name}</span>
                        {dial && (
                          <span className="shrink-0 text-listbox-item-description tabular-nums">
                            +{country.dial}
                          </span>
                        )}
                        <span className={cn(styles.check(), "ms-0")}>
                          <Base.ItemIndicator>
                            <Icon icon={Check} size="sm" weight="bold" />
                          </Base.ItemIndicator>
                        </span>
                      </Base.Item>
                    )}
                  </Base.Collection>
                </Base.Group>
              )}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}

export interface CountryPickerProps {
  /** Two letters, such as "GB". */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (code: CountryCode | null) => void;
  /** Only these countries, as two letters each. By default all of them. */
  countries?: readonly string[];
  /** Countries to put first, such as the ones you ship to most. */
  suggested?: readonly string[];
  /** Shows each country's dialing code, which people can also search by. @default false */
  dial?: boolean;
  /** How countries are marked: with "letters", with a "flag", or with "both". @default "letters" */
  mark?: CountryMarkLook;
  /** @default "Choose a Country" */
  placeholder?: string;
  /** 24, 32 or 40px tall. @default "md" */
  size?: InputSize;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Sends the two letters with a form. */
  name?: string;
  /** Names it when there is no Field label. */
  "aria-label"?: string;
  className?: string;
}

/**
 * Finds a country by its name, by its two letters or by its dialing code. The names come from
 * the browser, in the reader's language, so they add nothing to the download.
 */
export function CountryPicker({
  value,
  defaultValue = null,
  onValueChange,
  countries,
  suggested,
  dial = false,
  mark,
  placeholder,
  size = "md",
  disabled,
  readOnly,
  required,
  name,
  "aria-label": ariaLabel,
  className,
}: CountryPickerProps): ReactElement {
  const field = useFieldContext();
  const words = useWords("phone", phoneWords);
  const locale = resolveLocale(useFormat().locale);
  const [own, setOwn] = useState(defaultValue);
  const shown = value === undefined ? own : value;
  const country = findCountry(shown, locale);
  return (
    <CountryList
      value={shown}
      onValueChange={(next) => {
        if (value === undefined) setOwn(next);
        onValueChange?.(next);
      }}
      countries={countries}
      suggested={suggested}
      dial={dial}
      mark={mark}
      disabled={disabled}
      readOnly={readOnly}
      required={required ?? field.required}
      name={name}
    >
      <Base.Trigger
        aria-label={ariaLabel}
        className={cn(inputBoxStyles({ size }).box(), pickerTriggerClass, className)}
      >
        {country ? (
          <>
            <CountryMark code={country.code} mark={mark} />
            <span className="min-w-0 flex-1 truncate">{country.name}</span>
            {dial && <span className="text-input-affix-text tabular-nums">+{country.dial}</span>}
          </>
        ) : (
          <span className="min-w-0 flex-1 truncate text-input-placeholder">
            {placeholder ?? words.chooseCountry}
          </span>
        )}
        <Icon
          icon={CaretDown}
          className="shrink-0 text-input-icon transition-transform duration-fast-02 in-data-[popup-open]:rotate-180"
        />
      </Base.Trigger>
    </CountryList>
  );
}
