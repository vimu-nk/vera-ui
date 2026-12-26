import {
  type CountryCode,
  isSupportedCountry,
  type PhoneNumber as Parsed,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
} from "libphonenumber-js/min";
import { phoneWords } from "../words";

/** What Vera made of a number that somebody typed. */
export interface PhoneReading {
  /**
   * The number to store: "+12125550123", or "+13125550123;ext=204" with an extension. Empty
   * until it is long enough to call.
   */
  value: string;
  /** Exactly what was typed. */
  typed: string;
  /** The country that it belongs to, as two letters. */
  country?: CountryCode;
  /** As written at home: "(212) 555-0123". */
  local: string;
  /** As written for the rest of the world: "+1 212 555 0123". */
  international: string;
  /** The numbers to dial after somebody answers. */
  extension?: string;
  /** Why it cannot be called yet. */
  problem: "short" | "long" | "unreadable" | "country" | null;
  /** It can be called, but its first digits are unusual for the country. */
  unusual: boolean;
}

const nothing = (typed: string, problem: PhoneReading["problem"]): PhoneReading => ({
  value: "",
  typed,
  local: "",
  international: "",
  problem,
  unusual: false,
});

/** An extension is written by us, in the reader's words, so it never doubles up. */
const without = (number: Parsed) => {
  number.setExt("");
  return number;
};

/**
 * Reads a phone number the way people write it: with spaces, brackets, dashes, a leading 0, +44,
 * 0094 or "ext. 204". Gives null for an empty text.
 */
export function readPhone(
  text: string,
  country?: CountryCode,
  extension?: string,
): PhoneReading | null {
  const typed = text.trim();
  if (!typed) return null;
  const length = validatePhoneNumberLength(typed, country);
  const found = parsePhoneNumberFromString(typed, country);
  if (!found) {
    if (length === "INVALID_COUNTRY") return nothing(typed, "country");
    return nothing(
      typed,
      length === "TOO_SHORT" || /^\+?\d{0,3}$/.test(typed) ? "short" : "unreadable",
    );
  }
  const ext = extension?.replace(/\D/g, "") || found.ext || undefined;
  const number = without(found);
  const short = length === "TOO_SHORT" || length === "INVALID_LENGTH";
  const problem = number.isPossible()
    ? null
    : length === "TOO_LONG"
      ? "long"
      : short
        ? "short"
        : "unreadable";
  return {
    value: problem ? "" : `${number.number}${ext ? `;ext=${ext}` : ""}`,
    typed,
    country: number.country,
    local: number.formatNational(),
    international: number.formatInternational(),
    extension: ext,
    problem,
    unusual: !problem && !number.isValid(),
  };
}

/** Reads a stored number: "+12125550123" or "+13125550123;ext=204". */
export function readStored(value: string | null | undefined): PhoneReading | null {
  if (!value) return null;
  const [number = "", ext] = value.replace(/^tel:/, "").split(";ext=");
  return readPhone(number, undefined, ext);
}

/**
 * Writes a stored number for people. At home it is written the local way, and everywhere else
 * with its country code. The words are English unless you give your own.
 */
export function formatPhone(
  value: string,
  {
    home,
    extension = true,
    words = phoneWords,
  }: { home?: string; extension?: boolean; words?: Pick<typeof phoneWords, "withExtension"> } = {},
): string {
  const read = readStored(value);
  if (!read?.value) return value;
  const local = home && isSupportedCountry(home) && read.country === home;
  return `${local ? read.local : read.international}${extension && read.extension ? ` ${words.withExtension(read.extension)}` : ""}`;
}

/**
 * Says what is wrong in one sentence, or null when the number can be called. It is in English
 * unless you give your own words.
 */
export function phoneProblem(
  read: PhoneReading | null,
  countryName?: string,
  words: Pick<typeof phoneWords, "tooShort" | "tooLong" | "noSuchCode" | "unreadable"> = phoneWords,
): string | null {
  switch (read?.problem) {
    case "short":
      return words.tooShort(countryName);
    case "long":
      return words.tooLong(countryName);
    case "country":
      return words.noSuchCode;
    case "unreadable":
      return words.unreadable;
    default:
      return null;
  }
}
