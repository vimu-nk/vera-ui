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

export const kindNames: Record<CodeKind, string> = {
  code128: "Code 128",
  ean13: "EAN-13",
  ean8: "EAN-8",
  itf14: "ITF-14",
  code39: "Code 39",
  "gs1-128": "GS1-128",
  datamatrix: "Data Matrix",
  "gs1-datamatrix": "GS1 Data Matrix",
  pdf417: "PDF417",
  qr: "QR Code",
};

/** Square codes hold their text in two directions and need no text line below. */
export const isSquare = (kind: CodeKind): boolean =>
  kind === "qr" || kind === "datamatrix" || kind === "gs1-datamatrix";

function checkDigits(value: string, length: number, name: string): string | null {
  const odd = value.replace(/\d/g, "")[0];
  if (odd !== undefined)
    return `${name} holds digits only. Take out “${odd === " " ? "the space" : odd}”.`.replace(
      "“the space”",
      "the space",
    );
  if (value.length !== length && value.length !== length - 1)
    return `${name} has ${length} digits. This has ${value.length}.`;
  if (value.length === length) {
    const right = checkDigit(value.slice(0, -1));
    if (right !== Number(value.at(-1)))
      return `The last digit should be ${right}, not ${value.at(-1)}. Check the number for a typing mistake.`;
  }
  return null;
}

/**
 * Says in words what is wrong with a value for a kind of code, or `null` when it fits. Use it in
 * the `validate` of a Field, so people learn it before they print a hundred labels.
 */
export function checkCode(kind: CodeKind, value: string): string | null {
  if (!value) return "There is nothing to put in the code yet.";
  if (kind === "ean13") return checkDigits(value, 13, "EAN-13");
  if (kind === "ean8") return checkDigits(value, 8, "EAN-8");
  if (kind === "itf14") return checkDigits(value, 14, "ITF-14");
  if (kind === "code39") {
    const odd = /[^0-9A-Z \-.$/+%]/.exec(value)?.[0];
    if (odd && /[a-z]/.test(odd)) return "Code 39 holds capital letters only.";
    return odd ? `Code 39 cannot hold “${odd}”. Try Code 128 or a QR Code.` : null;
  }
  if (kind === "code128") {
    // biome-ignore lint/suspicious/noControlCharactersInRegex: Code 128 holds plain ASCII
    const odd = /[^\u0000-\u007f]/.exec(value)?.[0];
    return odd ? `Code 128 cannot hold “${odd}”. Try a QR Code.` : null;
  }
  if (kind === "gs1-128" || kind === "gs1-datamatrix") {
    const facts = readGs1(value);
    if (!facts || !value.startsWith("("))
      return "GS1 needs numbers in brackets, such as (01)09521234543213(17)261231.";
    for (const { ai, label, value: held } of facts) {
      if (ai !== "00" && ai !== "01" && ai !== "02") continue;
      const right = checkDigit(held.slice(0, -1));
      if (right !== Number(held.at(-1)))
        return `The last digit of the ${label} should be ${right}, not ${held.at(-1)}.`;
    }
  }
  return null;
}
