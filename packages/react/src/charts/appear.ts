import type { CSSProperties } from "react";

const FROM = {
  left: "-12px 100% -12px -12px",
  right: "-12px -12px -12px 100%",
  top: "-12px -12px 100% -12px",
  bottom: "100% -12px -12px -12px",
  /** Opens to both sides. */
  row: "-12px 50%",
  column: "50% -12px",
  cell: "50%",
};

/** For a mark that shows up once, when its chart does. Goes with `appear`. */
export const appears = "animate-chart-open reduced-motion:animate-none";

/** The later ones start up to 360 ms after the first, however many there are. */
export const inTurn = (at: number, of: number): CSSProperties => ({
  animationDelay: `${Math.round((at / Math.max(1, of)) * 360)}ms`,
});

/**
 * Uncovers a mark from the side it grows from, in its turn. Only for marks without words: words
 * are there from the start, so nobody waits to read.
 */
export const appear = (from: keyof typeof FROM, at = 0, of = 1): CSSProperties =>
  ({ "--open-from": FROM[from], ...inTurn(at, of) }) as CSSProperties;
