/**
 * Opens every page of the built website and looks for what a reader would trip over:
 * accessibility problems in light and in dark, text that runs off a phone, links that
 * lead nowhere, and errors in the console.
 *
 *     pnpm build && pnpm check [/components/button …]
 *
 * VERA_BROWSER=firefox or webkit (Safari's engine) opens them there instead of in Chromium.
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";

const ROOT = fileURLToPath(new URL("../dist/client/", import.meta.url));
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

/** The file behind an address, the way static hosts look it up. */
const fileOf = (path) =>
  [path, `${path}.html`, join(path, "index.html")]
    .map((each) => join(ROOT, each))
    .find((each) => existsSync(each) && statSync(each).isFile());

const server = createServer((request, response) => {
  const file = fileOf(decodeURIComponent(new URL(request.url, "http://x").pathname));
  if (!file) return response.writeHead(404).end();
  response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "text/plain" });
  response.end(readFileSync(file));
});
await new Promise((done) => server.listen(0, done));
const origin = `http://localhost:${server.address().port}`;

const problems = [];
const found = (page, text) => problems.push(`${page}: ${text}`);

const all = [
  "/",
  ...[...readFileSync(join(ROOT, "llms.txt"), "utf8").matchAll(/\]\((\/.+?)\.md\)/g)].map(
    ([, url]) => url,
  ),
];
// Without the first slash too: Git Bash on Windows turns "/components/button" into a folder.
const wanted = process.argv.slice(2).map((path) => (path.startsWith("/") ? path : `/${path}`));
const pages = wanted.length ? wanted : all;

const engine = process.env.VERA_BROWSER ?? "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch(
  engine === "chromium" ? { executablePath: process.env.VERA_CHROMIUM } : {},
);

/** Waits until nothing moves, because a fading text has too little contrast. */
const settle = (page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(
      document
        .getAnimations()
        .filter((each) => Number.isFinite(each.effect?.getComputedTiming().endTime))
        .map((each) => each.finished),
    );
  });

async function visit(path, { theme, width, height }) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
    hasTouch: width < 600,
  });
  // Street maps ask a map service, and a check must not depend on it. They show the plain map then.
  const outside = (url) => new URL(url, origin).origin !== origin;
  await context.route(
    (url) => /^https?:$/.test(url.protocol) && outside(url),
    (route) => route.abort(),
  );
  const page = await context.newPage();
  const view = `${path} (${theme}, ${width})`;
  page.on("pageerror", (error) => found(view, error.message.slice(0, 300)));
  page.on("console", (message) => {
    if (message.type() === "error" && !outside(message.location().url))
      found(view, message.text().slice(0, 300));
  });
  await page.goto(origin + path, { waitUntil: "networkidle" });
  // The built text is there at once. The check waits until React has taken it over.
  // What people write in an editor is not React's, so it doesn't count.
  await page.waitForFunction(() =>
    [...document.querySelectorAll("main, h1, main a, main button")].every(
      (element) =>
        element.closest("[contenteditable]") ||
        Object.keys(element).some((key) => key.startsWith("__react")),
    ),
  );
  await settle(page);
  const wide = await page.evaluate(() => {
    const main = document.querySelector("main") ?? document.body;
    return Math.max(
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
      main.scrollWidth - main.clientWidth,
    );
  });
  if (wide > 0) found(view, `runs ${wide} px off the side`);
  await page.evaluate(AXE);
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, {
      resultTypes: ["violations"],
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
    });
    // An example is a small page of its own, with headings and regions that start again.
    const own = new Set(["heading-order", "landmark-unique"]);
    const inExample = ({ target }) => document.querySelector(target[0])?.closest("[data-example]");
    for (const violation of result.violations)
      if (own.has(violation.id))
        violation.nodes = violation.nodes.filter((node) => !inExample(node));
    result.violations = result.violations.filter(({ nodes }) => nodes.length);
    return result.violations.map(({ id, nodes }) => [
      id,
      nodes.length,
      nodes[0].target.join(" "),
      nodes[0].failureSummary?.split("\n")[1]?.trim(),
    ]);
  });
  for (const [id, count, target, why] of violations)
    found(view, `${id}, ${count} times, first at ${target}. ${why}`);
  // A tooltip is drawn only when people point at a chart, so its mistakes show only then.
  if (width > 600 && theme === "light")
    for (const chart of await page.locator("[data-example] svg:has([data-ts-key])").all()) {
      await chart.scrollIntoViewIfNeeded();
      const box = await chart.boundingBox();
      if (!box) continue;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
      await page.waitForTimeout(60);
    }
  const links =
    width > 600 && theme === "light"
      ? await page.evaluate(() => ({
          // Links in an example belong to an app that isn't there.
          links: [...document.querySelectorAll("a[href]")]
            .filter((a) => !a.closest("[data-example]"))
            .map((a) => a.getAttribute("href")),
          ids: [...document.querySelectorAll("[id]")].map(({ id }) => id),
        }))
      : undefined;
  await context.close();
  return links;
}

/** Typing in the search finds something, and the page stays. */
async function search() {
  const page = await browser.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") found("search", message.text().slice(0, 300));
  });
  await page.goto(`${origin}/`, { waitUntil: "networkidle" });
  await page.keyboard.press("Control+k");
  for (const [typed, name] of [
    ["button", "Button"],
    ["404", "Error Page"],
  ]) {
    await page.getByRole("combobox").fill(typed);
    await page.getByRole("option", { name }).first().waitFor({ timeout: 10_000 });
  }
  await page.close();
}
await search().catch((error) => found("search", error.message.slice(0, 300)));

const linked = new Map();
const views = [
  { theme: "light", width: 1440, height: 900 },
  { theme: "dark", width: 390, height: 844 },
  { theme: "dark", width: 1100, height: 800 },
];
const jobs = pages.flatMap((path) => views.map((view) => [path, view]));
await Promise.all(
  Array.from({ length: Math.min(6, availableParallelism() + 1) }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      const [path, view] = job;
      const links = await visit(path, view).catch((error) =>
        found(path, error.message.slice(0, 200)),
      );
      if (links) linked.set(path, links);
    }
  }),
);

// Links to a page, and to a place on it.
for (const [path, { links }] of linked) {
  for (const href of new Set(links)) {
    if (/^(https?:|mailto:)/.test(href) || href.startsWith("/frame")) continue;
    const { pathname, hash } = new URL(href, origin + path);
    if (!fileOf(pathname)) found(path, `${href} leads nowhere`);
    else if (hash && linked.has(pathname) && !linked.get(pathname).ids.includes(hash.slice(1)))
      found(path, `${href} has no such place on the page`);
  }
}

await browser.close();
server.close();
if (problems.length) {
  console.log(problems.sort().join("\n"));
  process.exitCode = 1;
}
console.log(`${pages.length} pages opened ${views.length} ways, ${problems.length} problems.`);
