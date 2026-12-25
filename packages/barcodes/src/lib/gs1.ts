/** What a GS1 number in brackets means, from the GS1 General Specifications. */
interface Meaning {
  label: string;
  /** Exactly this many characters. Without it, the value ends at a separator. */
  length?: number;
  kind?: "date" | "weight-kg" | "weight-lb" | "count";
}

const MEANINGS: Record<string, Meaning> = {
  "00": { label: "Shipping Unit", length: 18 },
  "01": { label: "Product Number", length: 14 },
  "02": { label: "Product Inside", length: 14 },
  "10": { label: "Batch" },
  "11": { label: "Made On", length: 6, kind: "date" },
  "12": { label: "Payment Due", length: 6, kind: "date" },
  "13": { label: "Packed On", length: 6, kind: "date" },
  "15": { label: "Best Before", length: 6, kind: "date" },
  "16": { label: "Sell By", length: 6, kind: "date" },
  "17": { label: "Expires", length: 6, kind: "date" },
  "20": { label: "Variant", length: 2 },
  "21": { label: "Serial Number" },
  "30": { label: "Count", kind: "count" },
  "37": { label: "Pieces Inside", kind: "count" },
  "240": { label: "Extra Product Number" },
  "241": { label: "Customer Part Number" },
  "250": { label: "Second Serial Number" },
  "400": { label: "Purchase Order" },
  "401": { label: "Consignment" },
  "402": { label: "Shipment", length: 17 },
  "410": { label: "Ship To", length: 13 },
  "411": { label: "Bill To", length: 13 },
  "412": { label: "Bought From", length: 13 },
  "413": { label: "Ship For", length: 13 },
  "414": { label: "Location", length: 13 },
  "420": { label: "ZIP Code" },
  "422": { label: "Country of Origin", length: 3 },
  "8004": { label: "Asset Number" },
  "8008": { label: "Made At" },
};
for (let n = 90; n < 100; n += 1) MEANINGS[String(n)] = { label: "Company Information" };

/** Weights carry the place of the decimal point in their last digit: 3103 is grams. */
function meaningOf(ai: string): (Meaning & { decimals?: number }) | undefined {
  if (MEANINGS[ai]) return MEANINGS[ai];
  const weight = /^(310|330|320|340)([0-5])$/.exec(ai);
  if (!weight) return undefined;
  const [, base = "", decimals = "0"] = weight;
  return {
    label: base === "310" || base === "320" ? "Net Weight" : "Gross Weight",
    length: 6,
    kind: base === "310" || base === "330" ? "weight-kg" : "weight-lb",
    decimals: Number(decimals),
  };
}

export interface Gs1Fact {
  /** The number in brackets, such as "17". */
  ai: string;
  /** What it means, in Title Case: "Expires". */
  label: string;
  /** Exactly as it stands in the code. */
  value: string;
  /** For dates: the plain day, "2026-12-31". */
  date?: string;
  /** For weights and counts. */
  amount?: number;
  unit?: "kg" | "lb";
}

const SEPARATOR = "\u001d";

/** GS1 writes years with two digits: they lie at most 50 years ahead and 49 back. */
function readDay(value: string, now = new Date()): string | undefined {
  if (!/^\d{6}$/.test(value)) return undefined;
  const thisYear = now.getUTCFullYear();
  let year = Math.floor(thisYear / 100) * 100 + Number(value.slice(0, 2));
  if (year - thisYear > 50) year -= 100;
  else if (thisYear - year > 49) year += 100;
  const month = Number(value.slice(2, 4));
  if (month < 1 || month > 12) return undefined;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  // Day 00 means the whole month, so its last day counts.
  const day = Number(value.slice(4)) || last;
  if (day > last) return undefined;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function toFact(ai: string, value: string): Gs1Fact | null {
  const meaning = meaningOf(ai);
  if (!value) return null;
  if (!meaning) return { ai, label: `GS1 ${ai}`, value };
  if (meaning.length && value.length !== meaning.length) return null;
  if (meaning.kind === "date") {
    const date = readDay(value);
    return date ? { ai, label: meaning.label, value, date } : null;
  }
  if (meaning.kind && !/^\d+$/.test(value)) return null;
  if (meaning.kind === "count") return { ai, label: meaning.label, value, amount: Number(value) };
  if (meaning.kind)
    return {
      ai,
      label: meaning.label,
      value,
      amount: Number(value) / 10 ** (meaning.decimals ?? 0),
      unit: meaning.kind === "weight-kg" ? "kg" : "lb",
    };
  return { ai, label: meaning.label, value };
}

function all(pairs: Iterable<readonly [string, string]>): Gs1Fact[] | null {
  const facts: Gs1Fact[] = [];
  for (const [ai, value] of pairs) {
    const fact = toFact(ai, value);
    if (!fact) return null;
    facts.push(fact);
  }
  return facts.length > 0 ? facts : null;
}

/** The way scanners send it: no brackets, and a separator after values without a fixed length. */
function readElements(text: string): Gs1Fact[] | null {
  const pairs: [string, string][] = [];
  let rest = text;
  while (rest) {
    const ai = [2, 3, 4].map((n) => rest.slice(0, n)).find((each) => meaningOf(each));
    if (!ai) return null;
    rest = rest.slice(ai.length);
    const length = meaningOf(ai)?.length;
    const end = length ?? (rest.includes(SEPARATOR) ? rest.indexOf(SEPARATOR) : rest.length);
    pairs.push([ai, rest.slice(0, end)]);
    rest = rest.slice(end);
    while (rest.startsWith(SEPARATOR)) rest = rest.slice(1);
  }
  return all(pairs);
}

/**
 * Reads what a GS1 code says: the product, its batch, when it expires. Takes the text with
 * brackets, the plain text a scanner sends, and a GS1 web address from a QR code. Gives `null` for
 * anything else.
 */
export function readGs1(text: string): Gs1Fact[] | null {
  const value = text.trim();
  if (/^\(\d{2,4}\)/.test(value))
    return all([...value.matchAll(/\((\d{2,4})\)([^(]*)/g)].map((m) => [m[1] ?? "", m[2] ?? ""]));
  if (/^https?:\/\//i.test(value)) {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      return null;
    }
    const steps = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
    const start = steps.findIndex(
      (step, i) => step === "01" && /^\d{8,14}$/.test(steps[i + 1] ?? ""),
    );
    if (start < 0) return null;
    const pairs: [string, string][] = [];
    for (let i = start; i + 1 < steps.length; i += 2) {
      const ai = steps[i] ?? "";
      const held = steps[i + 1] ?? "";
      pairs.push([ai, ai === "01" ? held.padStart(14, "0") : held]);
    }
    for (const [ai, held] of url.searchParams) if (meaningOf(ai)) pairs.push([ai, held]);
    return all(pairs);
  }
  // Some scanners put the kind of code in front: "]C1" for GS1-128, "]d2" for Data Matrix.
  const marked = /^\](C1|d2|Q3|e0)/.test(value);
  const sent = value.replace(/^\](C1|d2|Q3|e0)/, "");
  const bare = sent.startsWith(SEPARATOR) ? sent.slice(1) : sent;
  if (marked || value.includes(SEPARATOR) || /^(00\d{18}|0[12]\d{14})(?=\d{2}|$)/.test(bare))
    return readElements(bare);
  return null;
}

/** The digit that ends EAN, ITF-14 and shipping unit numbers, worked out from the ones before. */
export function checkDigit(digits: string): number {
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1)
    sum += Number(digits[digits.length - 1 - i]) * (i % 2 === 0 ? 3 : 1);
  return (10 - (sum % 10)) % 10;
}

/** The product number inside any code, always 14 digits, so the same product always matches. */
function productOf(code: string): string | null {
  const text = code.trim();
  if (/^(\d{8}|\d{12,14})$/.test(text) && checkDigit(text.slice(0, -1)) === Number(text.at(-1)))
    return text.padStart(14, "0");
  return readGs1(text)?.find((fact) => fact.ai === "01")?.value ?? null;
}

/**
 * True when two codes mean the same thing. An EAN-13 on a box and the GS1 code beside it hold the
 * same product number, written differently.
 */
export function sameCode(one: string, other: string): boolean {
  if (one.trim().toUpperCase() === other.trim().toUpperCase()) return true;
  const product = productOf(one);
  return product !== null && product === productOf(other);
}
