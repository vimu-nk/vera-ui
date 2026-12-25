/** A place on a vessel: bay, row and tier, as the six or seven digits on a stowage plan. */
export interface Slot {
  bay: number;
  /** "00" on the center line, even numbers to port, odd numbers to starboard. */
  row: string;
  /** From "02" up in the hold, from "82" (or "72") up on deck. */
  tier: number;
}

/** Reads "0140882" or "140882" as bay 14, row 08, tier 82. */
export function readSlot(position: string): Slot {
  const digits = position.replace(/\D/g, "").padStart(6, "0");
  return {
    bay: Number(digits.slice(0, -4)),
    row: digits.slice(-4, -2),
    tier: Number(digits.slice(-2)),
  };
}

const two = (n: number) => String(n).padStart(2, "0");

/**
 * The rows of a tier from port to starboard, seen from the stern as on every bay plan: even
 * numbers on the left, odd ones on the right, and 00 in the middle when there is one.
 */
export function rowNames(count: number): string[] {
  const half = Math.floor(count / 2);
  const side = Array.from({ length: half }, (_, i) => i * 2);
  return [
    ...side.map((n) => two(n + 2)).reverse(),
    ...(count % 2 ? ["00"] : []),
    ...side.map((n) => two(n + 1)),
  ];
}

/** Tiers from the bottom up. They count in twos. */
export const tierNumbers = (count: number, first: number) =>
  Array.from({ length: count }, (_, i) => first + i * 2);

/** "14-08-82", with three digits for the bay on the largest vessels. */
export const writeSlot = ({ bay, row, tier }: Slot) => `${two(bay)}-${row}-${two(tier)}`;
