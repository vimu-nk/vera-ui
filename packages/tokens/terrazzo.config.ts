import { readFileSync } from "node:fs";
import { defineConfig } from "@terrazzo/cli";
import css from "@terrazzo/plugin-css";

/** Semantic color groups and shadows: the only tokens a theme changes. */
const THEMED = [
  "accent",
  "background",
  "border",
  "chart",
  "field",
  "focus",
  "geo",
  "highlight",
  "search-match",
  "icon",
  "interactive",
  "layer",
  "link",
  "overlay",
  "portrait",
  "skeleton",
  "support",
  "text",
  "toggle",
].flatMap((group) => [`color.${group}`, `color.${group}.**`]);

type Tokens = { [key: string]: Tokens | string };

const read = (file: string): Tokens =>
  JSON.parse(readFileSync(new URL(`./src/${file}.tokens.json`, import.meta.url), "utf8"));

/** Every token of a file with its value, such as ["menu.border", "{color.border.subtle.01}"]. */
const list = (tokens: Tokens, path: string[] = []): [string, string][] =>
  Object.entries(tokens).flatMap(([key, value]) => {
    if (key === "$value") return [[path.join("."), JSON.stringify(value)]];
    if (typeof value === "string" || (key.startsWith("$") && key !== "$root")) return [];
    return list(value, key === "$root" ? path : [...path, key]);
  });

const components = read("components");

/** Component tokens (button.*, menu.*, ...): they point at themed tokens, so dark repeats them. */
const COMPONENTS = Object.keys(components)
  .filter((key) => !key.startsWith("$"))
  .map((component) => `${component}.**`);

const uses = (names: string[]) =>
  list(components)
    .filter(([, value]) => names.some((name) => value.includes(`{${name}}`)))
    .map(([name]) => name);

/** What is lighter on floating surfaces in dark, and the component tokens that point at it. */
const RAISED = list(read("theme-dark-overlay")).map(([name]) => name);

/** The utilities that paint a floating surface: bg-layer-overlay, bg-modal-background, ... */
const FLOATING = ["layer.overlay", ...uses(["color.layer.overlay"])]
  .map((name) => `.bg-${name.replaceAll(".", "-")}`)
  .join(", ");

const ON_FLOATING = `:where([data-theme="dark"] :is(${FLOATING}):not([data-theme="dark"] [data-theme="light"] *))`;

/** What gets stronger when the device asks for more contrast. */
const CONTRAST = list(read("theme-dark-contrast")).map(([name]) => name);

/** The colors that belong to the brand. An app changes `--vera-color-blue-*` and they follow. */
const BRAND =
  /^--vera-color-(interactive(-hover|-active|-subtle|-subtle-hover)?|link-primary(-hover)?|icon-interactive|focus|border-(interactive|selected)|layer-01-selected(-hover)?|toggle-pressed-hover|support-info-.+|accent-blue-.+|chart-(categorical-01|sequential-0[1-7]|diverging-0[5-7]|age-01))$/;

const { blue } = JSON.parse(
  readFileSync(new URL("./src/color.tokens.json", import.meta.url), "utf8"),
).color;
const [, STRENGTH, HUE] = blue["700"].$value.components;

/**
 * A theme gives these colors a lightness of their own. This works them out from the brand color, so
 * that a new brand reaches them too. The lightness stays, and with it the contrast. A browser that
 * can't calculate with colors keeps Vera's blue.
 */
const followBrand = (selector: string, contents: string): string => {
  const colors = contents.matchAll(/(--vera-[\w-]+): oklch\(([\d.]+%) ([\d.]+) ([\d.]+)\);/g);
  const lines = [...colors]
    .filter(([, name = ""]) => BRAND.test(name))
    .map(([, name, lightness, strength, hue]) => {
      const c = (Number(strength) / STRENGTH).toFixed(3);
      const h = (Number(hue) - HUE).toFixed(1);
      return `    ${name}: oklch(from var(--vera-color-blue-700) ${lightness} calc(c * ${c}) calc(h + ${h}));`;
    });
  if (!lines.length) return "";
  return `\n@supports (color: oklch(from red l calc(c * 1) calc(h + 1))) {\n  ${selector} {\n${lines.join("\n")}\n  }\n}`;
};

/** Semantic spacing: the only tokens density changes. */
const DENSITY = ["inset", "inline", "stack", "page", "section"].map((group) => `space.${group}.**`);

/** Builds the DTCG tokens in ./src into CSS custom properties in ./dist. */
export default defineConfig({
  tokens: ["./src/vera.resolver.json"],
  outDir: "./dist/",
  plugins: [
    css({
      filename: "tokens.css",
      variableName: (token) => `--vera-${token.id.replaceAll(".", "-")}`,
      permutations: [
        {
          input: { theme: "light", density: "default" },
          prepare: (contents) =>
            `:root {\n  color-scheme: light;\n  ${contents}\n}${followBrand(":root", contents)}`,
        },
        {
          input: { theme: "light", density: "default" },
          // A part of a dark page can be light, such as a sheet of paper. It keeps the page's own
          // density and brand color.
          include: [...THEMED, "shadow.**", ...COMPONENTS],
          prepare: (contents) =>
            `[data-theme="light"] {\n  color-scheme: light;\n  ${contents}\n}${followBrand('[data-theme="light"]', contents)}`,
        },
        {
          input: { theme: "dark", density: "default" },
          // Primitives are already on :root; dark only swaps the semantic colors and shadows.
          include: [...THEMED, "shadow.**", ...COMPONENTS],
          prepare: (contents) =>
            `[data-theme="dark"] {\n  color-scheme: dark;\n  ${contents}\n}${followBrand('[data-theme="dark"]', contents)}`,
        },
        {
          input: { theme: "dark-overlay", density: "default" },
          include: [...RAISED, ...uses(RAISED)],
          // A light part of a dark page stays light. `:where` lets an app win with any selector.
          prepare: (contents) => `${ON_FLOATING} {\n  ${contents}\n}`,
        },
        {
          input: { theme: "dark-contrast", density: "default" },
          include: [...CONTRAST, ...uses(CONTRAST)],
          // After the floating surfaces, which would otherwise keep their quiet edges.
          prepare: (contents) =>
            `@media (prefers-contrast: more) {\n  [data-theme="dark"], ${ON_FLOATING} {\n    ${contents}\n  }\n}`,
        },
        {
          input: { theme: "light", density: "compact" },
          include: DENSITY,
          prepare: (contents) => `[data-density="compact"] {\n  ${contents}\n}`,
        },
        {
          input: { theme: "light", density: "default" },
          // A part of a compact page can be roomier, such as a form.
          include: DENSITY,
          prepare: (contents) => `[data-density="default"] {\n  ${contents}\n}`,
        },
      ],
    }),
  ],
});
