// Tests the check that apps run. `node --test scripts/vera-check.test.mjs`
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const folders = [];
after(() => {
  for (const folder of folders) rmSync(folder, { recursive: true });
});

/** Runs the check in an app made of these files. */
function check(files, ...paths) {
  const app = mkdtempSync(join(tmpdir(), "vera-check-"));
  folders.push(app);
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(app, name)), { recursive: true });
    writeFileSync(join(app, name), text);
  }
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [at("../packages/react/bin/vera-check.mjs"), ...paths],
    { cwd: app, encoding: "utf8" },
  );
  assert.equal(stderr, "");
  return {
    status,
    stdout,
    found: [...stdout.matchAll(/^(\S+:\d+) {2}(.+)$/gm)].map(([, , what]) => what),
  };
}

test("a part of your own passes when it is built from Vera", () => {
  const { status, stdout } = check({
    "src/shelf.tsx": `import { cn } from "@vera-ui/react";
/* It was #ff0000 before. */
export const Shelf = ({ className, full }) => (
  <section className={cn("grid w-[22rem] gap-stack-md rounded-container border border-border-subtle-01 bg-layer-01 p-4", className)}>
    <h2 className="type-heading-02 text-text-primary">Shelf 12</h2>
    <div className="bg-[var(--shelf-full)] rounded-[2px]" style={{ width: \`\${full}%\` }} />
    <Button className="rounded-full">Count It</Button>
    <Related pages={["text-input"]} href="#facade" />
  </section>
);`,
    "src/app.css": `@import "tailwindcss";
@import "@vera-ui/react/theme.css";
/* color: #123456 */
:root { --vera-radius-control: 8px; --vera-button-primary-background: #0b6478; --shelf-full: var(--vera-color-support-success-icon); }
.shelf { font-size: 0.9em; border-radius: 0; }`,
    "node_modules/other/index.js": `"bg-blue-500"`,
  });
  assert.equal(status, 0, stdout);
});

test("finds what an app made up, with its place", () => {
  const { status, stdout, found } = check({
    "src/page.tsx": `<div className="bg-[#123456] text-[13px]
  md:hover:bg-blue-500 -mt-2 text-sm rounded-t-xl shadow-md bg-primary/50 text-muted-foreground">
  <i style={{ color: "#fff", fontSize: "13px" }} />
</div>`,
    "src/app.css": `@theme { --color-brand: oklch(0.5 0.1 200); --radius-card: 14px; }
.card { box-shadow: 0 1px 2px rgb(0 0 0 / 0.1); @apply bg-white; }`,
  });
  assert.equal(status, 1);
  assert.deepEqual(
    found.sort(),
    [
      "--color-brand: oklch(0.5 0.1 200)",
      "--radius-card: 14px",
      "bg-[#123456]",
      "bg-primary",
      "bg-white",
      "box-shadow: 0 1px 2px rgb(0 0 0 / 0.1)",
      "color: #fff",
      "fontSize: 13px",
      "bg-blue-500",
      "rounded-t-xl",
      "shadow-md",
      "text-[13px]",
      "text-muted-foreground",
      "text-sm",
    ].sort(),
  );
  assert.match(stdout, /src\/page\.tsx:2 {2}text-sm\n {4}Use type-body-01/);
});

test("names from elsewhere work once the app gives them a value from Vera", () => {
  const files = {
    "src/theirs.tsx": `<p className="bg-primary rounded-lg" />`,
    "src/app.css": `@theme inline { --color-primary: var(--vera-color-interactive); --radius-lg: var(--vera-radius-container); }`,
  };
  assert.equal(check(files).status, 0);
  assert.equal(check(files, "src/theirs.tsx").status, 0);
});

test("the developer allows a value, with a reason", () => {
  const allowed = check({
    "a.tsx": `// vera-ok: the color of our partner's logo\n<i className="bg-[#123456]" />`,
    "b.tsx": `// vera-ok-file: a wall display with colors of its own\n\n\n\n\n\n<i className="bg-[#123456]" />`,
  });
  assert.equal(allowed.status, 0);
  assert.match(allowed.stdout, /2 values are allowed/);
  assert.equal(check({ "a.tsx": `// vera-ok:\n<i className="bg-[#123456]" />` }).status, 1);
});

test("Tailwind comes before Vera", () => {
  const { found } = check({
    "app.css": `@import "@vera-ui/react/theme.css";\n@import "tailwindcss";`,
  });
  assert.equal(found.length, 1);
});

test("everything it recommends exists", () => {
  const theme = readFileSync(at("../packages/tokens/tailwind.css"), "utf8");
  const names = ["muted", "accent", "card", "popover", "destructive", "input", "ring", "border"]
    .concat("primary", "secondary", "foreground", "white", "black")
    .concat("primary-foreground", "card-foreground", "destructive-foreground")
    .concat([
      "gray-500",
      "blue-500",
      "red-500",
      "green-500",
      "amber-500",
      "violet-500",
      "cyan-500",
    ]);
  const classes = ["bg", "text", "border", "ring"].flatMap((paint) =>
    names.map((name) => `${paint}-${name}`),
  );
  for (const size of ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl"])
    classes.push(`text-${size}`);
  const { stdout } = check({ "a.tsx": [...classes, "rounded-lg", "shadow-md"].join("\n") });
  const recommended = new Set(
    stdout.match(/(?<=^ {4}Use .*)\b(?:bg|text|border|outline|rounded|shadow|type)-[\w-]+/gm),
  );
  assert.ok(recommended.size > 25);
  for (const name of recommended) {
    const [, kind, token] = /^(\w+)-(.+)$/.exec(name);
    const line = {
      type: `@utility ${name} {`,
      rounded: `--radius-${token}:`,
      shadow: `--shadow-${token}:`,
    };
    assert.ok(theme.includes(line[kind] ?? `--color-${token}:`), `${name} doesn't exist`);
  }
});
