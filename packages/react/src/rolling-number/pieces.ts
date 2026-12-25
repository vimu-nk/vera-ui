/** A part of a written number: a digit in its place, or a separator, a sign, a currency. */
export interface Piece {
  /** The same place keeps its key while the number changes: the hundreds stay the hundreds. */
  key: string;
  text: string;
  digit: number | null;
  /** How far from the right, so that the units can turn first. */
  place: number;
  fresh?: boolean;
  leaving?: boolean;
}

/** Cuts a formatted number into places, counted from the decimal point outwards. */
export function toPieces(parts: readonly Intl.NumberFormatPart[]): Piece[] {
  let whole = 0;
  for (const { type, value } of parts) if (type === "integer") whole += value.length;
  const pieces: Piece[] = [];
  let started = false;
  let decimals = 0;
  for (const { type, value } of parts) {
    if (type === "integer" || type === "fraction") {
      started = true;
      for (const letter of value) {
        const at = type === "integer" ? --whole : -++decimals;
        const digit = "0123456789".indexOf(letter);
        pieces.push({ key: `${at}`, text: letter, digit: digit < 0 ? null : digit, place: at });
      }
    } else {
      const key =
        type === "group" ? `group ${whole}` : `${type} ${started ? "after" : "before"} ${value}`;
      pieces.push({ key, text: value, digit: null, place: whole });
    }
  }
  const low = -decimals;
  for (const piece of pieces) piece.place -= low;
  return pieces;
}

/** The new pieces, with those that are no longer needed kept in place until they have closed. */
export function merge(before: readonly Piece[], next: readonly Piece[]): Piece[] {
  const had = new Set(before.map((piece) => piece.key));
  const has = new Set(next.map((piece) => piece.key));
  const list: Piece[] = next.map((piece) =>
    had.has(piece.key) ? piece : { ...piece, fresh: true },
  );
  before.forEach((piece, i) => {
    if (has.has(piece.key)) return;
    // Straight after whatever stood to its left.
    const left = before[i - 1]?.key;
    const at = left === undefined ? -1 : list.findIndex((each) => each.key === left);
    list.splice(at + 1, 0, { ...piece, leaving: true });
  });
  return list;
}
