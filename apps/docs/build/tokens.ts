import { globSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { toHexText } from "../src/lib/brand.ts";

const TOKENS = fileURLToPath(new URL("../../../packages/tokens/", import.meta.url));

export const GROUPS = [
  "Color",
  "Palette",
  "Type",
  "Space and Size",
  "Shape and Depth",
  "Motion",
  "Layout",
  "Components",
] as const;

export interface TokenRow {
  /** Without `--vera-`, such as `color-layer-01`. */
  name: string;
  group: (typeof GROUPS)[number];
  /** The final value in the light theme and the usual density. */
  value: string;
  /** Only when it is another one. */
  dark?: string;
  compact?: string;
  /** The token it takes its value from. */
  from?: string;
  /** Its name in Tailwind classes: `layer-01` for `bg-layer-01`. */
  tailwind?: string;
  use?: string;
}

const HUES =
  /^color-(blue|gray|red|orange|yellow|lime|green|teal|cyan|purple|magenta|white|black)\b/;
const SIMPLE: [RegExp, TokenRow["group"]][] = [
  [HUES, "Palette"],
  [/^color-/, "Color"],
  [/^(type|font)-/, "Type"],
  [/^(space|size)-/, "Space and Size"],
  [/^(radius|shadow|opacity|border-width)-/, "Shape and Depth"],
  [/^(duration|easing|spring|stagger)\b/, "Motion"],
  [/^(breakpoint|grid|layout|z)-/, "Layout"],
];

type Values = Map<string, string>;

/** The variables of one block, such as `[data-theme="dark"]`. */
function block(css: string, selector: string): Values {
  const start = css.indexOf(`\n${selector} {`);
  const text = css.slice(start, css.indexOf("\n}", start));
  return new Map(
    [...text.matchAll(/--vera-([\w-]+): ([^;]+);/g)].map(([, name = "", value = ""]) => [
      name,
      value,
    ]),
  );
}

const REFERENCE = /^var\(--vera-([\w-]+)\)$/;

function resolve(value: string, layers: Values[]): string {
  return value.replace(/var\(--vera-([\w-]+)\)/g, (whole, name: string) => {
    for (const layer of layers) {
      const next = layer.get(name);
      if (next) return resolve(next, layers);
    }
    return whole;
  });
}

/** What the token files say about each token, by name. */
function descriptions(): Values {
  const found: Values = new Map();
  const walk = (node: unknown, path: string[]) => {
    if (!node || typeof node !== "object") return;
    const { $description: text } = node as { $description?: string };
    if (text && path.length) found.set(path.join("-"), text);
    for (const [key, each] of Object.entries(node))
      if (!key.startsWith("$")) walk(each, [...path, key]);
  };
  for (const file of globSync("src/*.tokens.json", { cwd: TOKENS }))
    walk(JSON.parse(readFileSync(TOKENS + file, "utf8")), []);
  return found;
}

export function readTokens(): TokenRow[] {
  const css = `\n${readFileSync(`${TOKENS}dist/tokens.css`, "utf8")}`;
  const light = block(css, ":root");
  const dark = block(css, '[data-theme="dark"]');
  const compact = block(css, '[data-density="compact"]');
  const classes = new Map(
    [
      ...readFileSync(`${TOKENS}tailwind.css`, "utf8").matchAll(
        /--(?:color|radius|shadow|ease)-([\w-]+): var\(--vera-([\w-]+)\)/g,
      ),
    ].map(([, name = "", from = ""]) => [from, name]),
  );
  const uses = descriptions();
  const rows: TokenRow[] = [];
  for (const [name, raw] of light) {
    // A text style is one token. Its parts are only for rare cases.
    if (/^type-.*-(font-(size|weight|family)|line-height|letter-spacing)$/.test(name)) continue;
    const value = toHexText(resolve(raw, [light]));
    const inDark = toHexText(resolve(dark.get(name) ?? raw, [dark, light]));
    const inCompact = toHexText(resolve(compact.get(name) ?? raw, [compact, light]));
    const from = REFERENCE.exec(raw)?.[1];
    const tailwind = name.startsWith("type-") ? name : classes.get(name);
    const use = uses.get(name);
    rows.push({
      name,
      group: SIMPLE.find(([test]) => test.test(name))?.[1] ?? "Components",
      value,
      ...(inDark !== value ? { dark: inDark } : {}),
      ...(inCompact !== value ? { compact: inCompact } : {}),
      ...(from ? { from } : {}),
      ...(tailwind ? { tailwind } : {}),
      ...(use ? { use } : {}),
    });
  }
  return rows.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
}

/** `virtual:tokens` is every token with its values, read from the built CSS. */
export function tokens(): Plugin {
  return {
    name: "vera-docs-tokens",
    resolveId: (id) => (id === "virtual:tokens" ? `\0${id}` : undefined),
    load(id) {
      if (id !== "\0virtual:tokens") return;
      this.addWatchFile(`${TOKENS}dist/tokens.css`);
      const rows = readTokens();
      return `export const tokens = JSON.parse(${JSON.stringify(JSON.stringify(rows))});`;
    },
  };
}
