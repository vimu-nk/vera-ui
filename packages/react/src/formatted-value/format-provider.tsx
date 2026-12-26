import { createContext, type ReactElement, type ReactNode, useContext, useMemo } from "react";
import { type PaperSize, resolveLocale, type WeekStart, withChoices } from "../lib/locale";
import { joinWords, type WordSettings } from "../lib/words";

export type UnitSystem = "metric" | "imperial";

export interface FormatSettings {
  /**
   * Language and region for numbers and dates: "en-US", "en-GB", "de".
   * @default the page's `<html lang>`, else "en-US"
   */
  locale?: string;
  /** Which units people read. Values are always given in metric and converted. @default "metric" */
  units?: UnitSystem;
  /** The currency for amounts that do not name their own: "USD", "EUR". */
  currency?: string;
  /** Shows times as they are in this place: "America/New_York". @default the person's own */
  timeZone?: string;
  /** A 12-hour clock with AM and PM, or a 24-hour clock. @default the language's own */
  hourCycle?: 12 | 24;
  /** The first day of the week: 0 for Sunday, 1 for Monday, 6 for Saturday. @default the region's */
  weekStartsOn?: WeekStart;
  /** The paper that documents are printed on. @default the region's */
  paper?: PaperSize;
  /**
   * The words inside Vera's parts, such as "Clear" or "Load More", in your own language. Name only
   * the ones you change, and keep them outside the component: `{ tableFooter: { more: "Mehr" } }`.
   * `englishWords` from `@vera-ui/react/words` has them all.
   */
  words?: WordSettings;
}

const FormatContext = createContext<FormatSettings>({});

/**
 * The settings from the nearest FormatProvider. When an app chose its own clock or first day of
 * the week, `locale` carries that too, so `Intl` follows it: "en-US-u-hc-h23".
 */
export function useFormat(): FormatSettings {
  return useContext(FormatContext);
}

export interface FormatProviderProps extends FormatSettings {
  children: ReactNode;
}

/**
 * Put once near the root of an app, with the company's or the person's own choices. Every part of
 * Vera inside then follows the same language, currency, units, time zone, clock, first day of the
 * week, paper and words. A second one inside changes only what it names.
 */
export function FormatProvider({
  children,
  locale,
  units,
  currency,
  timeZone,
  hourCycle,
  weekStartsOn,
  paper,
  words,
}: FormatProviderProps): ReactElement {
  const outer = useFormat();
  const value = useMemo(() => {
    const cycle = hourCycle ?? outer.hourCycle;
    const week = weekStartsOn ?? outer.weekStartsOn;
    const language = locale ?? outer.locale;
    return {
      locale:
        cycle || week !== undefined ? withChoices(resolveLocale(language), cycle, week) : language,
      units: units ?? outer.units,
      currency: currency ?? outer.currency,
      timeZone: timeZone ?? outer.timeZone,
      hourCycle: cycle,
      weekStartsOn: week,
      paper: paper ?? outer.paper,
      words: joinWords(outer.words, words),
    };
  }, [locale, units, currency, timeZone, hourCycle, weekStartsOn, paper, words, outer]);
  return <FormatContext.Provider value={value}>{children}</FormatContext.Provider>;
}
