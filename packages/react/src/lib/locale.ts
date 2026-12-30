/** The locale for dates and numbers: the one passed in, else the page's <html lang>, else en-US. */
export function resolveLocale(locale?: string): string {
  if (locale) return locale;
  if (typeof document !== "undefined" && document.documentElement.lang) {
    return document.documentElement.lang;
  }
  return "en-US";
}

/** The first day of the week: Sunday, Monday or Saturday. */
export type WeekStart = 0 | 1 | 6;

const DAY_NAMES = { 0: "sun", 1: "mon", 6: "sat" } as const;

/**
 * Writes somebody's own choices into the name of their language, the way browsers read them:
 * "en-US" with a 24-hour clock is "en-US-u-hc-h23". Everything that formats a date then follows.
 */
export function withChoices(locale: string, hourCycle?: 12 | 24, weekStartsOn?: WeekStart): string {
  if (!hourCycle && weekStartsOn === undefined) return locale;
  try {
    const name = new Intl.Locale(
      locale,
      hourCycle ? { hourCycle: hourCycle === 12 ? "h12" : "h23" } : {},
    ).toString();
    if (weekStartsOn === undefined) return name;
    const plain = name.replace(/-fw-\w+/, "");
    const day = `-u-fw-${DAY_NAMES[weekStartsOn]}`;
    return plain.includes("-u-") ? plain.replace("-u-", `${day}-`) : `${plain}${day}`;
  } catch {
    return locale;
  }
}

/** The country a language is read in: "US" for "en-US", and for plain "en" too. */
function regionOf(locale?: string): string {
  try {
    return new Intl.Locale(resolveLocale(locale)).maximize().region ?? "";
  } catch {
    return "";
  }
}

const SUNDAY = "AU BR CA CN CO HK ID IL IN JP KR MX PE PH PK PR PT SA SG TH TW US VE ZA".split(" ");
const SATURDAY = "AE AF BH DZ EG IQ IR JO KW LY OM QA SD SY YE".split(" ");

/** The first day of the week for a place, from 0 for Sunday. */
export function firstWeekday(locale?: string): WeekStart {
  const name = resolveLocale(locale);
  const chosen = /-fw-(sun|mon|sat)/.exec(name)?.[1];
  if (chosen) return chosen === "sun" ? 0 : chosen === "mon" ? 1 : 6;
  const region = regionOf(name);
  return SUNDAY.includes(region) ? 0 : SATURDAY.includes(region) ? 6 : 1;
}

// shortcut: Afghanistan, Iran and India have a weekend of their own. Add them when somebody asks.
const OFF_ON_FRIDAY = "BH DZ EG IL IQ JO KW LY OM QA SA SD SY YE".split(" ");

/** The days most people are off in a place, from 0 for Sunday. */
export const weekendOf = (locale?: string): readonly number[] =>
  OFF_ON_FRIDAY.includes(regionOf(locale)) ? [5, 6] : [6, 0];

/** Whether a language reads the clock in two halves of 12 hours. */
export function hourCycleOf(locale?: string): 12 | 24 {
  const options = new Intl.DateTimeFormat(resolveLocale(locale), {
    hour: "numeric",
  }).resolvedOptions();
  return options.hour12 ? 12 : 24;
}

export type PaperSize = "a4" | "letter";

const LETTER = "BZ CA CL CO CR GT MX NI PA PH PR SV US VE".split(" ");

/** The paper that offices in a place print on. */
export const paperOf = (locale?: string): PaperSize =>
  LETTER.includes(regionOf(locale)) ? "letter" : "a4";

/**
 * Browsers and servers put different narrow spaces around the dash of a range and before AM and
 * PM, and React then finds two texts that differ. A plain space reads the same everywhere.
 */
export const plainSpaces = (text: string): string => text.replace(/[\u2009\u202f]/g, " ");
