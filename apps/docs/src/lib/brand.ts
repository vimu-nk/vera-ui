/**
 * One brand color becomes a full scale. Vera keeps the lightness of every step fixed, so text that
 * is readable on Vera's blue stays readable on any color: only the hue and strength change.
 */
export const VERA_BLUE = "#2E52AE";

const LADDER = [
  [50, 0.975, 0.0102],
  [100, 0.945, 0.0229],
  [200, 0.895, 0.044],
  [300, 0.82, 0.0794],
  [400, 0.72, 0.1299],
  [500, 0.625, 0.1476],
  [600, 0.535, 0.1476],
  [700, 0.465, 0.1535],
  [800, 0.395, 0.1181],
  [900, 0.32, 0.0915],
  [950, 0.25, 0.0664],
] as const;
const VERA_STRENGTH = 0.1535;

export type Scale = Record<number, string>;
/** Lightness, strength and hue, as in the token files. */
type Tone = readonly [number, number, number];

const toLinear = (u: number) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4);
const toGamma = (u: number) => (u <= 0.0031308 ? 12.92 * u : 1.055 * u ** (1 / 2.4) - 0.055);

const channels = (hex: string) =>
  [1, 3, 5].map((at) => toLinear(Number.parseInt(hex.slice(at, at + 2), 16) / 255)) as [
    number,
    number,
    number,
  ];

function toOklch(hex: string): { chroma: number; hue: number } {
  const [r, g, b] = channels(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { chroma: Math.hypot(a, y), hue: Math.atan2(y, a) };
}

function toRgb(lightness: number, chroma: number, hue: number) {
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function toHex(lightness: number, wanted: number, hue: number): string {
  let chroma = wanted;
  let rgb = toRgb(lightness, chroma, hue);
  // Screens can't show every strong color, so it gets calmer until it fits.
  while (chroma > 0 && rgb.some((v) => v < -1e-4 || v > 1.0001)) {
    chroma -= 0.002;
    rgb = toRgb(lightness, Math.max(chroma, 0), hue);
  }
  return `#${rgb
    .map((v) =>
      Math.round(toGamma(Math.min(Math.max(v, 0), 1)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase()}`;
}

const hex2 = (share: number) =>
  Math.round(share * 255)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();

/** Writes `rgb()` and `oklch()` colors in a text as hex, the form that people know. */
export const toHexText = (text: string): string =>
  text
    .replace(/oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)/g, (_, l, c, h) =>
      toHex(Number(l) / 100, Number(c), (Number(h) * Math.PI) / 180),
    )
    .replace(
      /rgb\(([\d.]+)% ([\d.]+)% ([\d.]+)%(?: \/ ([\d.]+))?\)/g,
      (_, r, g, b, alpha) =>
        `#${[r, g, b].map((v) => hex2(Number(v) / 100)).join("")}${alpha ? ` at ${Math.round(Number(alpha) * 100)}%` : ""}`,
    );

export const isHex = (text: string) => /^#[0-9a-f]{6}$/i.test(text);

export function brandScale(hex: string): Scale {
  const { chroma, hue } = toOklch(hex);
  const strength = Math.min(chroma / VERA_STRENGTH, 1.39);
  return Object.fromEntries(
    LADDER.map(([step, lightness, usual]) => [step, toHex(lightness, usual * strength, hue)]),
  );
}

/** Vera's own blue 700, which the themes measure their blues from. */
const VERA_HUE = 265.0854;

/**
 * What a theme makes of a brand color where it has a lightness of its own: in dark, and for the
 * focus ring. Hue and strength come from the brand, as `followBrand` in
 * packages/tokens/terrazzo.config.ts does.
 */
export function brandAt(hex: string, [lightness, strength, hue]: Tone): string {
  const own = toOklch(brandScale(hex)[700] ?? hex);
  return toHex(
    lightness,
    (own.chroma * strength) / VERA_STRENGTH,
    own.hue + ((hue - VERA_HUE) * Math.PI) / 180,
  );
}

export function brandCss(hex: string): string {
  const lines = Object.entries(brandScale(hex)).map(
    ([step, value]) => `  --vera-color-blue-${step}: ${value};`,
  );
  // Parts of a page with a theme of their own start the scale again, so they are named too.
  return `:root,\n[data-theme] {\n${lines.join("\n")}\n}`;
}

const luminance = (hex: string) => {
  const [r, g, b] = channels(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** From 1 (the same color) to 21 (black on white). WCAG AA asks for 4.5 for text. */
export function contrast(one: string, other: string): number {
  const [light = 0, dark = 0] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}
