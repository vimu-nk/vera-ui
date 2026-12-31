import { chartColor, type StepScale } from "@vera-ui/react/chart-kit";

/** The colors that tell ports and kinds apart, without yellow: yellow only warns. */
const APART = [1, 2, 3, 5, 6, 7, 8] as const;
/** The same hues, soft enough for whole blocks of color. */
const SOFT = ["blue", "orange", "teal", "purple", "green", "magenta", "lime"] as const;

/** The color of a port or a kind from its place in the list. Later ones are all gray. */
export const paintAt = (index: number): string => chartColor(APART[index] ?? "other");

/** The same color for large areas. */
export const softPaintAt = (index: number): string => {
  const hue = SOFT[index];
  return hue ? `var(--vera-color-accent-${hue}-solid)` : "var(--vera-color-accent-gray-solid)";
};

/** A soft area with a strong edge, for bars that would cover half a card. `strength` in percent. */
export const softArea = (paint: string, strength = 42) => ({
  backgroundColor: `color-mix(in oklab, ${paint} ${strength}%, var(--vera-plot-surface))`,
  borderTopColor: paint,
});

/**
 * The softer five of the seven steps. A yard is one large area, and only a block that is too full
 * should stand out in it.
 */
export const soften = (scale: StepScale): StepScale => ({
  ...scale,
  step: (value) => Math.round(((scale.step(value) - 1) * 4) / 6) + 1,
});
