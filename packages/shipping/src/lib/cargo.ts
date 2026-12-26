import type { FormatSettings } from "@vera-ui/react";
import { wordsFor } from "@vera-ui/react/kit";
import { shippingWords } from "../words";

/** What a container is for, read from the third letter of its ISO 6346 size and type code. */
export type ContainerKind =
  "Dry" | "High Cube" | "Reefer" | "Open Top" | "Flat Rack" | "Tank" | "Other";

export const CONTAINER_KINDS: readonly ContainerKind[] = [
  "Dry",
  "High Cube",
  "Reefer",
  "Open Top",
  "Flat Rack",
  "Tank",
  "Other",
];

/** The key of each kind in the words of `containerKinds`. */
export const KIND_WORDS = {
  Dry: "dry",
  "High Cube": "highCube",
  Reefer: "reefer",
  "Open Top": "openTop",
  "Flat Rack": "flatRack",
  Tank: "tank",
  Other: "other",
} as const satisfies Record<ContainerKind, string>;

/** "45R1" is a 40 ft high cube reefer. The second character says how high it is. */
export function containerKind(iso: string | undefined): ContainerKind {
  const code = iso?.toUpperCase() ?? "";
  const group = code[2];
  if (group === "R" || group === "H") return "Reefer";
  if (group === "U") return "Open Top";
  if (group === "P") return "Flat Rack";
  if (group === "T" || group === "K" || group === "N") return "Tank";
  if (group === "G" || group === "V") return "5E6".includes(code[1] ?? "-") ? "High Cube" : "Dry";
  return "Other";
}

/**
 * "20 ft", "40 ft" or "45 ft", from the first character of the code. The unit is English, unless
 * you give the settings from `useFormat`.
 */
export function containerLength(iso: string | undefined, settings?: FormatSettings): string | null {
  const first = iso?.[0]?.toUpperCase();
  const feet = first === "2" ? "20" : first === "4" ? "40" : first === "L" ? "45" : null;
  return feet && wordsFor("shipping", shippingWords, settings).feet(feet);
}

/** A port on a voyage. */
export interface Port {
  /** The five letters of its UN/LOCODE, "USSAV", or your own code. */
  code: string;
  /** In Title Case: "New York". */
  name?: string;
}

/** The part of a UN/LOCODE that people read on a plan: "CMB". */
export const shortPort = (code: string) => (code.length === 5 ? code.slice(2) : code);
