/**
 * A color for a series or a part. The numbers are Vera's eight chart colors, in an order where
 * neighbors stay apart for people who are color-blind. Tones are for meaning only: never use
 * `danger` because it is a nice red. `line-2` is the second color, made clear enough for a line
 * that crosses bars.
 */
export type ChartColor =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | `line-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8}`
  | "muted"
  | "other"
  | "success"
  | "warning"
  | "danger"
  | "neutral";

/** The CSS color behind a chart color, so it follows the theme. */
export function chartColor(color: ChartColor): string {
  if (typeof color === "number") return `var(--vera-color-chart-categorical-0${color})`;
  if (color.startsWith("line-")) return `var(--vera-color-chart-line-0${color.slice(5)})`;
  if (color === "muted" || color === "other") return `var(--vera-color-chart-${color})`;
  return `var(--vera-color-support-${color}-icon)`;
}

/** The same color for a line over bars. Tones and grays stay as they are. */
export const overBars = (color: ChartColor): ChartColor =>
  typeof color === "number" ? `line-${color}` : color;

/** The color a series gets from its place in the list. The ninth and later are all gray. */
export function colorAt(index: number): ChartColor {
  return index < 8 ? ((index + 1) as ChartColor) : "other";
}
