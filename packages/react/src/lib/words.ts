import type { FormatSettings } from "../formatted-value/format-provider";
import type { EnglishWords } from "../words";

// No React in this file: a server can call plain functions that need words, such as `toCsv`.

/**
 * Every word inside Vera's parts, by part. An add-on package puts its own words in here too:
 * `declare module "@vera-ui/react/words" { interface VeraWords { phone: typeof phoneWords } }`.
 */
export interface VeraWords extends EnglishWords {}

/** Some of the words, for a FormatProvider. What is left out stays as it was. */
export type WordSettings = { readonly [Part in keyof VeraWords]?: Partial<VeraWords[Part]> };

/** Lays some words over others. One that is `undefined` counts as left out. */
function over<Words extends object>(words: Words, own: object | undefined): Words {
  const given = Object.entries(own ?? {}).filter(([, word]) => word !== undefined);
  return { ...words, ...Object.fromEntries(given) };
}

/** The app's words over the English ones, worked out once for each set of words. */
const joined = new WeakMap<object, object>();

/**
 * The words of one part, for a function that has the settings of the app: the app's own where it
 * gave them, English elsewhere. In a component, `useWords` finds the settings by itself.
 */
export function wordsFor<Part extends keyof VeraWords>(
  part: Part,
  english: VeraWords[Part],
  settings: FormatSettings | undefined,
): VeraWords[Part] {
  const own = settings?.words?.[part];
  if (!own) return english;
  let words = joined.get(own) as VeraWords[Part] | undefined;
  if (!words) {
    words = over(english, own);
    joined.set(own, words);
  }
  return words;
}

/** Puts the words that somebody gives in one place, over the ones from further out. */
export function joinWords(
  outer: WordSettings | undefined,
  inner: WordSettings | undefined,
): WordSettings | undefined {
  if (!outer || !inner) return inner ?? outer;
  const all: Record<string, object | undefined> = { ...outer };
  for (const [part, words] of Object.entries(inner)) all[part] = over(all[part] ?? {}, words);
  return all as WordSettings;
}
