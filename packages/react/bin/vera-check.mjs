#!/usr/bin/env node
/**
 * Finds colors, text sizes, corners and shadows that an app made up instead of using Vera's.
 *
 *   vera-check              looks through the folder it runs in
 *   vera-check src/pages    looks only there
 *
 * It judges values, never who wrote a component: parts of your own are welcome. Say yes to a value
 * with a comment on its line or the line above: `vera-ok: the color of our partner's logo`. At the
 * top of a file, `vera-ok-file: the reason` does it for the whole file.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join, relative, resolve } from "node:path";

const SKIP = new Set(["node_modules", "dist", "build", "out", "coverage", "storybook-static"]);
const CODE = new Set([".tsx", ".jsx", ".ts", ".js", ".mdx"]);

const COLOR =
  /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;
/** A size of its own. `0.9em` follows the text around it, and corners up to 4px are for small marks. */
const LENGTH = /(?<![\w.-])(?!0(?:px|rem)\b)[\d.]+(?:px|rem)\b/;
const isSize = (property, value) =>
  LENGTH.test(value) &&
  !value.includes("var(") &&
  !(/radius|rounded/i.test(property) && /^[0-4](?:\.\d+)?px$/.test(value.trim()));

/** What to use for a color, by what it is painted on. */
const instead = (paint, bg, text, border) =>
  /^(bg|from|via|to)$/.test(paint) ? bg : /^(text|fill|stroke)$/.test(paint) ? text : border;

const meaning = (name) => (paint) =>
  instead(
    paint,
    `bg-support-${name}-bg-subtle`,
    `text-support-${name}-text`,
    `border-support-${name}-border`,
  );
const quiet = (paint) =>
  instead(paint, "bg-layer-01 or bg-layer-02", "text-text-secondary", "border-border-subtle-01");
const main = (paint) =>
  instead(paint, "bg-interactive", "text-link-text", "border-border-interactive");

/** Tailwind's own colors, which do nothing with Vera, and Vera's raw ones, which skip the theme. */
const HUES = {
  ...Object.fromEntries(
    ["slate", "gray", "zinc", "neutral", "stone", "taupe", "mauve", "mist", "olive"].map((hue) => [
      hue,
      quiet,
    ]),
  ),
  ...Object.fromEntries(["blue", "sky", "indigo"].map((hue) => [hue, main])),
  ...Object.fromEntries(["red", "rose"].map((hue) => [hue, meaning("danger")])),
  ...Object.fromEntries(
    ["green", "emerald", "lime", "teal"].map((hue) => [hue, meaning("success")]),
  ),
  ...Object.fromEntries(["amber", "yellow", "orange"].map((hue) => [hue, meaning("warning")])),
  ...Object.fromEntries(
    ["purple", "violet", "fuchsia", "pink", "magenta"].map((hue) => [hue, meaning("discovery")]),
  ),
  cyan: meaning("info"),
};
const PLAIN = {
  white: (paint) => instead(paint, "bg-layer-01", "text-text-on-color", "border-border-inverse"),
  black: (paint) =>
    instead(paint, "bg-background-inverse", "text-text-primary", "border-border-strong-01"),
};

/** Names from shadcn, which most AI tools write by habit. They do nothing with Vera. */
const FOREIGN = {
  foreground: () => "text-text-primary",
  primary: (paint) =>
    instead(paint, "bg-interactive", "text-text-primary", "border-border-interactive"),
  "primary-foreground": () => "text-text-on-color",
  secondary: (paint) =>
    instead(paint, "bg-layer-02", "text-text-secondary", "border-border-subtle-01"),
  "secondary-foreground": () => "text-text-primary",
  muted: quiet,
  "muted-foreground": () => "text-text-secondary",
  accent: (paint) =>
    instead(paint, "bg-layer-01-hover", "text-text-primary", "border-border-subtle-01"),
  "accent-foreground": () => "text-text-primary",
  card: (paint) => paint === "bg" && "bg-layer-01",
  "card-foreground": () => "text-text-primary",
  popover: (paint) => paint === "bg" && "bg-layer-overlay",
  "popover-foreground": () => "text-text-primary",
  destructive: meaning("danger"),
  "destructive-foreground": () => "text-text-on-color",
  border: () => "border-border-subtle-01",
  // Only where shadcn uses them: "text-input" is as likely the name of a file or a field.
  input: (paint) => paint.startsWith("border") && "border-border-field",
  ring: (paint) => /^(ring|outline)$/.test(paint) && "outline-focus",
};

const TEXT = {
  xs: "type-helper-01",
  sm: "type-body-01",
  base: "type-body-02",
  lg: "type-heading-03",
  xl: "type-heading-03",
  "2xl": "type-heading-04",
  "3xl": "type-heading-05",
  "4xl": "type-heading-06",
};
const CORNERS = "rounded-control, rounded-container or rounded-overlay";
const SHADOWS = "shadow-raised or shadow-overlay, only on things that float";

/** A class with everything in front of it, such as `md:hover:`. */
const css = (utility) =>
  new RegExp(`(?<![\\w$./#@-])((?:[\\w@/-]+(?:\\[[^\\]\\s]*\\])?:)*!?)${utility}(?![\\w-])`, "g");

const PAINT =
  "(bg|text|fill|stroke|from|via|to|ring|outline|divide|decoration|caret|accent|placeholder|border(?:-[trblxyse])?)";
const RULES = [
  [
    css(`${PAINT}-(${Object.keys(HUES).join("|")})-(\\d{2,3})`),
    ([, , paint, hue]) => HUES[hue](paint),
  ],
  [css(`${PAINT}-(white|black)`), ([, , paint, name]) => PLAIN[name](paint)],
  [
    css(
      `${PAINT}-(${Object.keys(FOREIGN)
        .sort((a, b) => b.length - a.length)
        .join("|")})`,
    ),
    ([, , paint, name]) => FOREIGN[name](paint),
    ([, , , name]) => `color-${name}`,
  ],
  [
    css("text-(xs|sm|base|lg|xl|[2-9]xl)"),
    ([, , size]) => TEXT[size] ?? "type-heading-07",
    ([, , size]) => `text-${size}`,
  ],
  [
    css("rounded(?:-(?:[trblse]|[tb][lr]|[se][se]))?-(xs|sm|md|lg|xl|[2-4]xl)"),
    () => CORNERS,
    ([, , size]) => `radius-${size}`,
  ],
  [css("shadow-(2xs|xs|sm|md|lg|xl|2xl)"), () => SHADOWS, ([, , size]) => `shadow-${size}`],
];

/** Values in brackets: a color anywhere, and a size where Vera has a scale. */
const BRACKETS = new RegExp(
  `(?<![\\w$./#@-])[\\w:!@/-]*?(${PAINT}|rounded[\\w-]*|shadow)-\\[([^\\]\\s]+)\\]`,
  "g",
);
/** `style={{ color: "#123456" }}`, `<Icon color="#123456">` and the options of a chart. */
const INLINE =
  /\b(color|background|backgroundColor|borderColor|border|outline|boxShadow|fontSize|borderRadius)\b["']?\s*[:=]\s*\{?\s*(["'`])([^"'`]*)\2/g;
const DECLARATION = /(?<![\w-])(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+)(?=[;}]|$)/g;

const byProperty = (property) =>
  /size|text/i.test(property)
    ? "a type- class, such as type-body-01"
    : /radius/i.test(property)
      ? CORNERS
      : /shadow/i.test(property)
        ? SHADOWS
        : "one of Vera's colors, such as bg-layer-01 or text-text-primary";

function checkCode(text, own) {
  const found = [];
  for (const [pattern, use, token] of RULES)
    for (const match of text.matchAll(pattern)) {
      const better = use(match);
      if (better && !(token && own.has(token(match))))
        found.push([match.index + match[1].length, match[0].slice(match[1].length), better]);
    }
  for (const match of text.matchAll(BRACKETS)) {
    const [whole, utility, , value] = match;
    const sized = /^(text|rounded|shadow)/.test(utility) && isSize(utility, value);
    if (COLOR.test(value.replaceAll("_", " ")) || sized)
      found.push([
        match.index,
        whole,
        byProperty(
          utility
            .replace("rounded", "radius")
            .replace(/^text$/, COLOR.test(value) ? "color" : "text"),
        ),
      ]);
  }
  for (const match of text.matchAll(INLINE)) {
    const [, property, , value] = match;
    if (
      COLOR.test(value) ||
      (/^(fontSize|borderRadius)$/.test(property) && isSize(property, value))
    )
      found.push([match.index, `${property}: ${value}`, byProperty(property)]);
  }
  return found;
}

/** Comments become spaces, so every line keeps its number. */
const withoutComments = (text) =>
  text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "));

function checkCss(text) {
  const found = [];
  const bare = withoutComments(text);
  for (const match of bare.matchAll(DECLARATION)) {
    const [, property, value] = match;
    // Vera's own variables are there to be changed: that is how an app gets its brand.
    if (property.startsWith("--vera-")) continue;
    const sized =
      /^(font-size|border(-[a-z]+)*-radius|--(text|radius|shadow)-.+)$/.test(property) &&
      isSize(property, value);
    if (COLOR.test(value) || sized)
      found.push([
        match.index,
        `${property}: ${value.trim().replace(/\s+/g, " ")}`,
        property.startsWith("--")
          ? "a value made from Vera, such as var(--vera-color-layer-01)"
          : byProperty(property),
      ]);
  }
  const order = (pattern) => bare.search(pattern);
  const vera = order(/@import\s+["']@vera-ui\//);
  const tailwind = order(/@import\s+["']tailwindcss["']/);
  if (vera >= 0 && tailwind > vera)
    found.push([
      tailwind,
      '@import "tailwindcss" after Vera',
      "it before Vera, or Tailwind's own colors come back",
    ]);
  for (const match of bare.matchAll(/@apply\s+([^;]+)/g))
    for (const [at, ...rest] of checkCode(match[1], new Set()))
      found.push([match.index + match[0].length - match[1].length + at, ...rest]);
  return found;
}

function* filesIn(path) {
  if (statSync(path).isFile()) {
    yield path;
    return;
  }
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || SKIP.has(entry.name)) continue;
    const child = join(path, entry.name);
    if (entry.isDirectory()) yield* filesIn(child);
    else if (entry.isFile() && (extname(child) === ".css" || CODE.has(extname(child)))) yield child;
  }
}

const asked = process.argv.slice(2);
const files = [
  ...new Set((asked.length ? asked : ["."]).flatMap((path) => [...filesIn(resolve(path))])),
]
  .filter((file) => !/\.(config|min|d)\.\w+$/.test(basename(file)))
  .map((file) => ({ file, text: readFileSync(file, "utf8") }));

/** Names the app gave a value of its own, such as `--color-primary`: their classes work. */
const own = new Set(
  (asked.length
    ? [...filesIn(process.cwd())]
        .filter((file) => extname(file) === ".css")
        .map((file) => readFileSync(file, "utf8"))
    : files.filter(({ file }) => extname(file) === ".css").map(({ text }) => text)
  )
    .flatMap((text) => [
      ...withoutComments(text).matchAll(/--((?:color|text|radius|shadow)-[\w-]+)\s*:/g),
    ])
    .map(([, name]) => name),
);

let wrong = 0;
let allowed = 0;
for (const { file, text } of files) {
  const found = extname(file) === ".css" ? checkCss(text) : checkCode(text, own);
  if (!found.length) continue;
  const lines = text.split("\n");
  const wholeFile = lines.slice(0, 5).some((line) => /vera-ok-file:\s*\w/.test(line));
  const seen = new Set();
  for (const [at, what, use] of found.sort(([a], [b]) => a - b)) {
    const line = text.slice(0, at).split("\n").length;
    if (seen.has(`${line} ${what}`)) continue;
    seen.add(`${line} ${what}`);
    if (
      wholeFile ||
      [lines[line - 1], lines[line - 2]].some((each) => /vera-ok:\s*\w/.test(each ?? ""))
    ) {
      allowed += 1;
      continue;
    }
    wrong += 1;
    console.log(
      `${relative(process.cwd(), file).replaceAll("\\", "/")}:${line}  ${what}\n    Use ${use}`,
    );
  }
}

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
if (allowed) console.log(`${count(allowed, "value is", "values are")} allowed with vera-ok.`);
if (wrong) {
  console.log(
    `\n${count(wrong, "value doesn't", "values don't")} come from Vera. Parts of your own are fine: build them with Vera's classes.\nThe classes are listed in node_modules/@vera-ui/react/AGENTS.md. If a value has to stay, the developer allows it with "vera-ok: the reason".`,
  );
  process.exitCode = 1;
} else
  console.log(
    `${count(files.length, "file", "files")} checked. Every value comes from Vera${allowed ? ", or is allowed" : ""}.`,
  );
