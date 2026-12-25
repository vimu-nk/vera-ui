import { type CountryCode, getCountries, getCountryCallingCode } from "libphonenumber-js/min";

export type { CountryCode };

export interface Country {
  /** Two letters, such as GB. */
  code: CountryCode;
  /** In the reader's language, from the browser. */
  name: string;
  /** Without the plus: 44. */
  dial: string;
}

/** Other names people type. Names in the reader's own language come from the browser. */
const ALSO: Partial<Record<CountryCode, string>> = {
  AE: "uae emirates dubai",
  BA: "bosnia",
  CD: "congo kinshasa drc",
  CG: "congo brazzaville",
  CI: "ivory coast",
  CZ: "czech republic",
  GB: "uk britain england scotland wales",
  KP: "north korea dprk",
  KR: "south korea",
  LK: "ceylon",
  MK: "macedonia",
  MM: "burma",
  NL: "holland",
  SA: "ksa",
  SZ: "swaziland",
  TR: "turkey",
  US: "usa america",
  VA: "vatican",
};

const known = new Map<string, readonly Country[]>();

/** Every country with a dialling code, in alphabetical order for the reader's language. */
export function allCountries(locale: string): readonly Country[] {
  const made = known.get(locale);
  if (made) return made;
  const names = new Intl.DisplayNames([locale], { type: "region", fallback: "code" });
  const order = new Intl.Collator(locale);
  const list = getCountries()
    .map((code) => ({ code, name: names.of(code) ?? code, dial: getCountryCallingCode(code) }))
    .sort((a, b) => order.compare(a.name, b.name));
  known.set(locale, list);
  return list;
}

export const findCountry = (
  code: string | null | undefined,
  locale: string,
): Country | undefined =>
  code ? allCountries(locale).find((country) => country.code === code) : undefined;

/** "Côte d’Ivoire" and "cote d'ivoire" are the same search. */
const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, "'").toLowerCase();

/** Several places share these codes. This is the one that most people mean. */
const MAIN: Record<string, CountryCode> = {
  1: "US",
  7: "RU",
  39: "IT",
  44: "GB",
  47: "NO",
  61: "AU",
  212: "MA",
  262: "RE",
  358: "FI",
  590: "GP",
  599: "CW",
};

/** 0 is the best match. Null is none. */
function rank({ code, name, dial }: Country, query: string): number | null {
  const digits = query.replace(/^(\+|00)/, "").replace(/[\s-]/g, "");
  if (/^\d+$/.test(digits)) {
    if (dial === digits) return (MAIN[dial] ?? code) === code ? 0 : 1;
    return dial.startsWith(digits) ? 2 : null;
  }
  if (code.toLowerCase() === query) return 0;
  const full = plain(name);
  if (full.startsWith(query)) return 1;
  const words = `${full} ${ALSO[code] ?? ""}`;
  if (words.split(/[\s('-]+/).some((word) => word.startsWith(query)) || words.includes(` ${query}`))
    return 2;
  return full.includes(query) ? 3 : null;
}

/** Finds countries by name, by their two letters, or by dialling code. Best matches first. */
export function searchCountries(list: readonly Country[], typed: string): readonly Country[] {
  const query = plain(typed.trim());
  if (!query || query === "+") return list;
  return list
    .map((country) => ({ country, score: rank(country, query) }))
    .filter((each): each is { country: Country; score: number } => each.score !== null)
    .sort((a, b) => a.score - b.score)
    .map(({ country }) => country);
}

/** The country in the reader's own settings, such as GB in "en-GB". */
export function countryOf(locale: string): CountryCode | undefined {
  try {
    const { region } = new Intl.Locale(locale).maximize();
    return getCountries().find((code) => code === region);
  } catch {
    return undefined;
  }
}
