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
          prepare: (contents) => `:root {\n  color-scheme: light;\n  ${contents}\n}`,
        },
        {
          input: { theme: "light", density: "default" },
          // A part of a dark page can be light, such as a sheet of paper. It keeps the page's own
          // density and brand color.
          include: [...THEMED, "shadow.**", ...COMPONENTS],
          prepare: (contents) => `[data-theme="light"] {\n  color-scheme: light;\n  ${contents}\n}`,
        },
        {
          input: { theme: "dark", density: "default" },
          // Primitives are already on :root; dark only swaps the semantic colors and shadows.
          include: [...THEMED, "shadow.**", ...COMPONENTS],
          prepare: (contents) => `[data-theme="dark"] {\n  color-scheme: dark;\n  ${contents}\n}`,
        },
        {
          input: { theme: "dark-overlay", density: "default" },
          include: [...RAISED, ...uses(RAISED)],
          // A light part of a dark page stays light. `:where` lets an app win with any selector.
          prepare: (contents) =>
            `:where([data-theme="dark"] :is(${FLOATING}):not([data-theme="dark"] [data-theme="light"] *)) {\n  ${contents}\n}`,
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
