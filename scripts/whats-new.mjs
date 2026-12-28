// Prints what a version changed, for its release on GitHub: `node scripts/whats-new.mjs [version]`.
// It is the part of the website's What's New page, and fails when that part was forgotten.
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const react = JSON.parse(read("packages/react/package.json"));
const version = process.argv[2] ?? react.version;
const page = read("apps/docs/content/resources/whats-new.mdx").replaceAll("\r\n", "\n");
const part = page.split(/^## /m).find((each) => each.startsWith(`${version}\n`));
if (!part) {
  console.error(`apps/docs/content/resources/whats-new.mdx says nothing about ${version}.`);
  process.exit(1);
}
// On GitHub, the website's own links need its address.
console.log(part.slice(version.length).trim().replaceAll("](/", `](${react.homepage}/`));
