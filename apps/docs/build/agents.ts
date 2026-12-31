/**
 * Writes `packages/react/AGENTS.md`: the instructions for AI tools that come with the package. The
 * guide and the list of parts are read from the website's own pages. With `--check` it only says
 * whether the file is up to date.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { importLine } from "../src/lib/import-line.ts";
import { readDemo } from "./code.ts";
import { readPages } from "./site.ts";

const FILE = fileURLToPath(new URL("../../../packages/react/AGENTS.md", import.meta.url));

const pages = readPages();

/** A page's text with the code of its examples, and without links, which lead nowhere inside a package. */
const plain = (url: string) => {
  const page = pages.find((each) => each.url === url);
  if (!page) throw new Error(`${url} is gone, and AGENTS.md needs it`);
  return page.body
    .replace(/^<Related .*\/>$/gm, "")
    .replace(/^<Demo of="(.+)" \/>$/gm, (_, of) => `\`\`\`tsx\n${readDemo(of)}\n\`\`\``)
    .replace(/\[([^\]]+)\]\(\/[^)]+\)/g, "$1")
    .replace(/^(#+) /gm, "$1# ")
    .trim();
};

/** The parts by the entry they are imported from, the main package first. */
const entries = new Map<string, string[]>();
for (const page of pages) {
  if (!page.package || page.overview) continue;
  const [, names = "", entry = ""] = /\{ (.+) \} from "(.+)"/.exec(importLine(page)) ?? [];
  const line = `- \`${names.replaceAll(", ", "`, `")}\`: ${page.description}`;
  entries.set(entry, [...(entries.get(entry) ?? []), line]);
}
const rank = (entry: string) => (entry.startsWith("@vera-ui/react") ? 0 : 1);
const list = [...entries]
  .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
  .map(([entry, lines]) => `### \`${entry}\`\n\n${lines.join("\n")}`)
  .join("\n\n");

const text = `<!-- Written by apps/docs/build/agents.ts from the pages of the website. Don't change it by hand. -->

# Building with Vera UI

Instructions for AI coding tools. They belong to the version of Vera UI that is installed here. Read
all of it before you build or change a screen.

## The Rules

1. **Design for this app.** Vera has parts and no page templates. Don't rebuild a page that you saw in
   an example, a story or another app. Begin with "Composing a Page" below.
2. **Look for a part first.** The list is at the end. When nothing fits, build your own from
   Vera's classes: "Your Own Parts" below. Never rebuild a part that is in the list, such as a top bar,
   a menu, a table or an error page.
3. **Read a part's settings before you use it.** Each has a comment in the \`.d.ts\` files in \`dist\`.
   Never invent a setting: there is no \`color="blue"\`.
4. **Tokens only.** No hex colors, no \`text-[13px]\`, no \`bg-gray-100\`, no \`@theme\` or
   variables with values you made up. \`text-sm\`, \`rounded-lg\`, \`shadow-md\` and \`bg-primary\` do
   nothing here, on purpose: never bring them back, use Vera's.
   - Surfaces: \`bg-background\`, \`bg-layer-01\`, \`bg-layer-02\`. Lines: \`border-border-subtle-01\`.
   - Text: \`text-text-primary\`, \`text-text-secondary\`. Styles: \`type-heading-03\`, \`type-body-01\`.
   - Space: \`gap-section-gap\`, \`gap-stack-md\`, \`gap-inline-sm\`, \`p-inset-lg\`. They follow the density.
   - Corners: \`rounded-control\`, \`rounded-container\`, \`rounded-overlay\`.
   - Color by size: the larger the area, the softer the color. \`bg-interactive\` and status colors are for
     small things that people press or notice. Bars, lines and meters take \`bg-chart-categorical-01\`. Blocks
     take \`bg-accent-blue-solid\` or \`bg-accent-blue-subtle\`, and cells take \`bg-chart-sequential-01\` to \`07\`.
     White, \`-bold\` and pastel over a large area glare in dark.
   - Fields: the same space on all sides, no empty line, and no room that nothing fills. Your own field starts
     with \`inputBoxStyles\`. A shortcut is drawn with \`Kbd\`, never with letters in a box of your own.
   - Colors with one meaning: yellow only warns. A note for the own team has a gray bar with a purple
     lock (\`text-support-discovery-icon\`), never a purple ground. A blank that the app fills in is teal.
   - Vera's colors are calm on purpose. Never make one stronger or brighter to get attention, and keep the soft
     focus ring as it is.
   - A bar of tools shows what people use most. The rest goes into a few menus with a clear name, not into a long
     row of equal icons and not behind three dots.
   - What needs somebody comes first, with the reason and since when. What is fine stays small, below it.
     Each row says one thing: the value that decides, with its name, and the rest in quiet words.
   - Icons beside text: \`h-lh shrink-0\` on the Icon, never a margin that you tried out. It then stands in the
     middle of the first line. The row people are on is \`bg-layer-01-selected\` with \`text-text-selected\`.
   - Charts: words in a chart have no outline. A line over bars takes \`line-1\` to \`line-8\` as its color, and
     \`CombinedChart\` does that by itself. A color can look right on a card and get lost on a bar.
   - What floats over the page, such as a menu of your own: \`bg-popover-background\` with one thin
     \`border-popover-border\` and \`shadow-overlay\`. In dark it is as dark as a card, never lighter.
   - Motion explains and never makes people wait. Move only \`transform\` and \`opacity\`, with \`duration-fast-02\` or
     \`duration-moderate-01\` and \`ease-productive-standard\`, and add \`reduced-motion:transition-none\`. After a
     decision, say what happened and let the next thing slide in. Nothing bounces, stamps or flies.
5. **Never:** gradients, glows, blur, glass, a colored stripe on a card, a card in a card, pills
   everywhere, emoji as icons, ALL CAPS, \`title=\` tooltips.
6. **One filled button on a page.** Danger actions are red. A bin means delete.
7. **Words:** Title Case for titles, labels, buttons, tabs and statuses. Sentences use normal case.
   Buttons say what happens: "Approve Payroll", not "Submit". Messages don't blame.
8. **Every list, table and page has all its states:** loading, empty, wrong, no access, and full.
9. **Only real things.** No search, bell, menu item, number or chart that the app has no use for.
10. **Money, dates and numbers** go through \`FormattedValue\` and \`FormatProvider\`, never through your own formatting.
11. **It works with a keyboard, a screen reader and a thumb.** Icon buttons have a label.
12. **Run \`vera-check\` after every change to a screen,** and repair what it finds. If the app has no
    script for it, add \`"check:vera": "vera-check"\` to its \`package.json\`. Only the developer allows a
    value with \`vera-ok\`: ask first, and never write it to make the check pass.

## Setting Up

\`\`\`css
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/react/fonts.css";
\`\`\`

Dark is \`data-theme="dark"\` on \`<html>\`, compact is \`data-density="compact"\`. Compose with \`render\`:
\`<DialogTrigger render={<Button />}>Edit</DialogTrigger>\`. Icons come from \`@phosphor-icons/react\`.

## Composing a Page

${plain("/patterns/composing-a-page")}

## Your Own Parts

${plain("/get-started/your-own-parts")}

## All Parts

Each heading is the entry to import from. Everything under \`@vera-ui/react/\` also comes from
\`@vera-ui/react\`. The other packages are add-ons: install one only when the app needs it.

${list}
`;

if (process.argv.includes("--check")) {
  if (readFileSync(FILE, "utf8").replaceAll("\r\n", "\n") !== text) {
    console.error("packages/react/AGENTS.md is out of date. Run: pnpm agents");
    process.exitCode = 1;
  }
} else writeFileSync(FILE, text);
