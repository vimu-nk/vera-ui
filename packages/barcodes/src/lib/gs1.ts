import type { FormatSettings } from "@vera-ui/react";
import { wordsFor } from "@vera-ui/react/kit";
import { gs1Words } from "../words";

/** What a GS1 number in brackets means, from the GS1 General Specifications. */
type Gs1Label = Exclude<keyof typeof gs1Words, "other">;

interface Meaning {
  label: Gs1Label;
  /** Exactly this many characters. Without it, the value ends at a separator. */
  length?: number;
  kind?: "date" | "weight-kg" | "weight-lb" | "count";
}

const MEANINGS: Record<string, Meaning> = {
  "00": { label: "shippingUnit", length: 18 },
  "01": { label: "product", length: 14 },
  "02": { label: "productInside", length: 14 },
  "10": { label: "batch" },
  "11": { label: "madeOn", length: 6, kind: "date" },
  "12": { label: "paymentDue", length: 6, kind: "date" },
  "13": { label: "packedOn", length: 6, kind: "date" },
  "15": { label: "bestBefore", length: 6, kind: "date" },
  "16": { label: "sellBy", length: 6, kind: "date" },
  "17": { label: "expires", length: 6, kind: "date" },
  "20": { label: "variant", length: 2 },
  "21": { label: "serialNumber" },
  "30": { label: "count", kind: "count" },
  "37": { label: "piecesInside", kind: "count" },
  "240": { label: "extraProduct" },
  "241": { label: "customerPart" },
  "250": { label: "secondSerialNumber" },
  "400": { label: "purchaseOrder" },
  "401": { label: "consignment" },
  "402": { label: "shipment", length: 17 },
  "410": { label: "shipTo", length: 13 },
  "411": { label: "billTo", length: 13 },
  "412": { label: "boughtFrom", length: 13 },
  "413": { label: "shipFor", length: 13 },
  "414": { label: "location", length: 13 },
  "420": { label: "zipCode" },
  "422": { label: "country", length: 3 },
  "8004": { label: "asset" },
  "8008": { label: "madeAt" },
};
for (let n = 90; n < 100; n += 1) MEANINGS[String(n)] = { label: "company" };

/** Weights carry the place of the decimal point in their last digit: 3103 is grams. */
function meaningOf(ai: string): (Meaning & { decimals?: number }) | undefined {
  if (MEANINGS[ai]) return MEANINGS[ai];
  const weight = /^(310|330|320|340)([0-5])$/.exec(ai);
  if (!weight) return undefined;
  const [, base = "", decimals = "0"] = weight;
  return {
    label: base === "310" || base === "320" ? "netWeight" : "grossWeight",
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

function toFact(ai: string, value: string, words: typeof gs1Words): Gs1Fact | null {
  const meaning = meaningOf(ai);
  if (!value) return null;
  if (!meaning) return { ai, label: words.other(ai), value };
  const label = words[meaning.label];
  if (meaning.length && value.length !== meaning.length) return null;
  if (meaning.kind === "date") {
    const date = readDay(value);
    return date ? { ai, label, value, date } : null;
  }
  if (meaning.kind && !/^\d+$/.test(value)) return null;
  if (meaning.kind === "count") return { ai, label, value, amount: Number(value) };
  if (meaning.kind)
    return {
      ai,
      label,
      value,
      amount: Number(value) / 10 ** (meaning.decimals ?? 0),
      unit: meaning.kind === "weight-kg" ? "kg" : "lb",
    };
  return { ai, label, value };
}

function all(pairs: Iterable<readonly [string, string]>, words: typeof gs1Words): Gs1Fact[] | null {
  const facts: Gs1Fact[] = [];
  for (const [ai, value] of pairs) {
    const fact = toFact(ai, value, words);
    if (!fact) return null;
    facts.push(fact);
  }
  return facts.length > 0 ? facts : null;
}

/** The way scanners send it: no brackets, and a separator after values without a fixed length. */
function readElements(text: string, words: typeof gs1Words): Gs1Fact[] | null {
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
  return all(pairs, words);
}

/**
 * Reads what a GS1 code says: the product, its batch, when it expires. Takes the text with
 * brackets, the plain text a scanner sends, and a GS1 web address from a QR code. Gives `null` for
 * anything else. The names are English, unless you give the settings from `useFormat`.
 */
export function readGs1(text: string, settings?: FormatSettings): Gs1Fact[] | null {
  const words = wordsFor("gs1", gs1Words, settings);
  const value = text.trim();
  if (/^\(\d{2,4}\)/.test(value))
    return all(
      [...value.matchAll(/\((\d{2,4})\)([^(]*)/g)].map((m) => [m[1] ?? "", m[2] ?? ""]),
      words,
    );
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
    return all(pairs, words);
  }
  // Some scanners put the kind of code in front: "]C1" for GS1-128, "]d2" for Data Matrix.
  const marked = /^\](C1|d2|Q3|e0)/.test(value);
  const sent = value.replace(/^\](C1|d2|Q3|e0)/, "");
  const bare = sent.startsWith(SEPARATOR) ? sent.slice(1) : sent;
  if (marked || value.includes(SEPARATOR) || /^(00\d{18}|0[12]\d{14})(?=\d{2}|$)/.test(bare))
    return readElements(bare, words);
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
