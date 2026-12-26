import type { FormatSettings } from "@vera-ui/react";
import { wordsFor } from "@vera-ui/react/kit";
import { codeKindWords, codeWords } from "../words";
import { checkDigit, readGs1 } from "./gs1";

/** Every code that Barcode draws. */
export type BarcodeKind =
  | "code128"
  | "ean13"
  | "ean8"
  | "itf14"
  | "code39"
  | "gs1-128"
  | "datamatrix"
  | "gs1-datamatrix"
  | "pdf417";

/** Every code that the scanner reads. */
export type CodeKind = BarcodeKind | "qr";

/** The names of all kinds, in English. */
export const kindNames: Record<CodeKind, string> = codeKindWords;

/** Square codes hold their text in two directions and need no text line below. */
export const isSquare = (kind: CodeKind): boolean =>
  kind === "qr" || kind === "datamatrix" || kind === "gs1-datamatrix";

function checkDigits(
  value: string,
  length: number,
  name: string,
  words: typeof codeWords,
): string | null {
  const odd = value.replace(/\d/g, "")[0];
  if (odd !== undefined) return words.digitsOnly(name, odd);
  if (value.length !== length && value.length !== length - 1)
    return words.wrongLength(name, length, value.length);
  if (value.length === length) {
    const right = checkDigit(value.slice(0, -1));
    if (right !== Number(value.at(-1))) return words.lastDigit(right, value.slice(-1));
  }
  return null;
}

/**
 * Says in words what is wrong with a value for a kind of code, or `null` when it fits. Use it in
 * the `validate` of a Field, so people learn it before they print a hundred labels. The words are
 * English, unless you give the settings from `useFormat`.
 */
export function checkCode(kind: CodeKind, value: string, settings?: FormatSettings): string | null {
  const words = wordsFor("codes", codeWords, settings);
  const names = wordsFor("codeKinds", codeKindWords, settings);
  if (!value) return words.nothing;
  if (kind === "ean13") return checkDigits(value, 13, names.ean13, words);
  if (kind === "ean8") return checkDigits(value, 8, names.ean8, words);
  if (kind === "itf14") return checkDigits(value, 14, names.itf14, words);
  if (kind === "code39") {
    const odd = /[^0-9A-Z \-.$/+%]/.exec(value)?.[0];
    if (odd && /[a-z]/.test(odd)) return words.capitalsOnly;
    return odd ? words.notInCode39(odd) : null;
  }
  if (kind === "code128") {
    // biome-ignore lint/suspicious/noControlCharactersInRegex: Code 128 holds plain ASCII
    const odd = /[^\u0000-\u007f]/.exec(value)?.[0];
    return odd ? words.notInCode128(odd) : null;
  }
  if (kind === "gs1-128" || kind === "gs1-datamatrix") {
    const facts = readGs1(value, settings);
    if (!facts || !value.startsWith("(")) return words.needsBrackets;
    for (const { ai, label, value: held } of facts) {
      if (ai !== "00" && ai !== "01" && ai !== "02") continue;
      const right = checkDigit(held.slice(0, -1));
      if (right !== Number(held.at(-1))) return words.lastDigitOf(label, right, held.slice(-1));
    }
  }
  return null;
}
