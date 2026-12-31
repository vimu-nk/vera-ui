/**
 * Writes tailwind.css: maps the --vera-* custom properties in dist/tokens.css onto
 * Tailwind CSS v4 theme variables and utilities, so utilities use Vera tokens only.
 * Run after `tz build`. Mapped with `inline`, so values stay live: themes, density and
 * app rebrands only change --vera-* variables.
 */
import { readFileSync, writeFileSync } from "node:fs";

const css = readFileSync(new URL("../dist/tokens.css", import.meta.url), "utf8");
const names = [...new Set([...css.matchAll(/(--vera-[a-z0-9-]+):/g)].map((m) => m[1]))].sort();
const has = (name) => names.includes(name);
const v = (name) => `var(${name})`;
const pick = (prefix) => names.filter((n) => n.startsWith(prefix));

const theme = [];
const add = (comment, lines) => {
  theme.push(`\n  /* ${comment} */`, ...lines.map((l) => `  ${l}`));
};

// Colors: every primitive and semantic color; Tailwind's own palette is removed.
// (Component colors are added further down.)
add(
  "Colors: utility name = token name, for example bg-layer-01, text-text-secondary, border-border-subtle-01",
  [
    "--color-*: initial;",
    ...pick("--vera-color-").map((n) => `--color-${n.slice("--vera-color-".length)}: ${v(n)};`),
  ],
);

// Component tokens: colors become color utilities (bg-button-primary-background,
// text-menu-item-text) and radii become corners (rounded-button, rounded-menu).
const components = JSON.parse(
  readFileSync(new URL("../src/components.tokens.json", import.meta.url), "utf8"),
);
const componentColors = [];
const componentRadii = [];
const walk = (node, path, type) => {
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("$") || typeof value !== "object") continue;
    const name = [...path, key].join("-");
    const kind = value.$type ?? type;
    if ("$value" in value) {
      if (kind === "color") componentColors.push(name);
      else if (key === "radius") componentRadii.push(path.join("-"));
    } else walk(value, [...path, key], kind);
  }
};
walk(components, [], undefined);
for (const n of componentColors) if (!has(`--vera-${n}`)) throw new Error(`no --vera-${n}`);
add(
  "Component colors: bg-button-primary-background, text-menu-item-shortcut, border-input-border",
  componentColors.map((n) => `--color-${n}: ${v(`--vera-${n}`)};`),
);

// Fonts.
add("Font families and weights", [
  "--font-*: initial;",
  ...["sans", "mono", "condensed"].map((f) => `--font-${f}: ${v(`--vera-font-family-${f}`)};`),
  ...pick("--vera-font-weight-").map((n) => {
    const w = n.slice("--vera-font-weight-".length);
    return `--font-weight-${w === "regular" ? "normal" : w}: ${v(n)};`;
  }),
]);

// Text sizes are replaced by the type-* utilities below.
add("Text sizes: use the type-* utilities, which set the whole text style", ["--text-*: initial;"]);

// Radius.
add(
  "Corners: rounded-control (4px), rounded-container (6px), rounded-overlay (8px) and the numeric scale",
  [
    "--radius-*: initial;",
    ...pick("--vera-radius-").map((n) => `--radius-${n.slice("--vera-radius-".length)}: ${v(n)};`),
    ...componentRadii.map((c) => `--radius-${c}: ${v(`--vera-${c}-radius`)};`),
  ],
);

// Shadows (themed).
add("Shadows, only for things that float: shadow-raised, shadow-overlay, shadow-dialog", [
  "--shadow-*: initial;",
  ...pick("--vera-shadow-").map((n) => `--shadow-${n.slice("--vera-shadow-".length)}: ${v(n)};`),
]);

// Easing and default transitions.
add("Motion: ease-productive-standard and friends; transitions default to fast-02 productive", [
  "--ease-*: initial;",
  ...pick("--vera-easing-").map((n) => `--ease-${n.slice("--vera-easing-".length)}: ${v(n)};`),
  `--default-transition-duration: ${v("--vera-duration-fast-02")};`,
  `--default-transition-timing-function: ${v("--vera-easing-productive-standard")};`,
]);

// Breakpoints, in rem so they follow the reader's font size.
const bp = pick("--vera-breakpoint-").map((n) => {
  const px = Number(css.match(new RegExp(`${n}:\\s*([\\d.]+)px`))[1]);
  return `--breakpoint-${n.slice("--vera-breakpoint-".length)}: ${px / 16}rem;`;
});
add("Breakpoints (Carbon): sm 320, md 672, lg 1056, xl 1312, 2xl 1584", [
  "--breakpoint-*: initial;",
  ...bp,
]);

// Named spacing and sizes, next to Tailwind's 4px numeric scale.
add(
  "Named spacing and sizes: p-inset-md, gap-stack-sm, h-control-md, size-icon-sm, h-row-default",
  [
    ...["inset", "inline", "stack", "page", "section"].flatMap((g) =>
      pick(`--vera-space-${g}-`).map(
        (n) => `--spacing-${n.slice("--vera-space-".length)}: ${v(n)};`,
      ),
    ),
    ...pick("--vera-size-").map((n) => `--spacing-${n.slice("--vera-size-".length)}: ${v(n)};`),
    ...pick("--vera-layout-").map((n) => `--spacing-${n.slice("--vera-".length)}: ${v(n)};`),
    `--container-content: ${v("--vera-layout-content-max")};`,
    `--container-reading: ${v("--vera-layout-reading-max")};`,
  ],
);

// Text styles as utilities: family, size, weight, line height, tracking and figures in one class.
const TABULAR = new Set(["label-condensed-01", "metric-01", "metric-02", "metric-03", "metric-04"]);
const styles = [
  ...new Set(
    pick("--vera-type-").map((n) =>
      n
        .slice("--vera-type-".length)
        .replace(/-(font-family|font-size|font-weight|line-height|letter-spacing)$/, ""),
    ),
  ),
];
const utilities = styles.map((s) => {
  const p = `--vera-type-${s}`;
  return [
    `@utility type-${s} {`,
    `  font-family: ${v(`${p}-font-family`)};`,
    `  font-size: ${v(`${p}-font-size`)};`,
    `  font-weight: ${v(`${p}-font-weight`)};`,
    `  line-height: ${v(`${p}-line-height`)};`,
    `  letter-spacing: ${v(`${p}-letter-spacing`)};`,
    TABULAR.has(s) ? "  font-variant-numeric: tabular-nums;" : null,
    "}",
  ]
    .filter(Boolean)
    .join("\n");
});

// Durations as utilities (Tailwind has no theme key for them).
const durations = pick("--vera-duration-").map(
  (n) =>
    `@utility duration-${n.slice("--vera-duration-".length)} {\n  transition-duration: ${v(n)};\n}`,
);

for (const needed of [
  "--vera-font-family-sans",
  "--vera-duration-fast-02",
  "--vera-layout-content-max",
]) {
  if (!has(needed)) throw new Error(`tokens.css has no ${needed}`);
}

const out = `/* Vera UI tokens for Tailwind CSS v4. Generated by scripts/tailwind.mjs: do not edit.
 * Tailwind's own colors, fonts, text sizes, corners, shadows, easings and breakpoints are
 * replaced by Vera's, so every utility stays on-system. Tailwind's 4px spacing scale stays.
 * Mapped with \`inline\` so values stay live: themes, density and app rebrands only change
 * --vera-* variables. */
@import "./dist/tokens.css";

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
@custom-variant compact (&:where([data-density="compact"], [data-density="compact"] *));

@theme inline {${theme.join("\n")}
}

/* Text styles: type-body-01, type-heading-03, type-metric-02 and so on. */
${utilities.join("\n\n")}

/* Durations: duration-fast-01 (70ms) to duration-slow-02 (700ms). */
${durations.join("\n\n")}
`;

writeFileSync(new URL("../tailwind.css", import.meta.url), out);
console.log(
  `tailwind.css: ${styles.length} text styles, ${pick("--vera-color-").length} colors, ${componentColors.length} component colors, ${componentRadii.length} component radii`,
);
