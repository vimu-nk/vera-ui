// The style file of each add-on package brings the groups of @vera-ui/react that the add-on is built
// on, so it also looks right in an app that uses a part of Vera. This finds the ones left out.
import { existsSync, globSync, readFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const packages = fileURLToPath(new URL("../packages", import.meta.url));
const read = (file) => readFileSync(`${packages}/${file}`, "utf8");
const namesIn = (list) =>
  list
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name && !name.startsWith("type "))
    .map((name) => name.split(" ")[0]);

const groupOf = new Map();
for (const file of globSync("react/src/groups/*.ts", { cwd: packages }))
  for (const [, list] of read(file).matchAll(/^export \{([^}]*)\}/gm))
    for (const name of namesIn(list)) groupOf.set(name, basename(file, ".ts"));

let missing = 0;
for (const theme of globSync("*/theme.css", { cwd: packages })) {
  const name = dirname(theme);
  if (name === "react" || !existsSync(`${packages}/${name}/src`)) continue;
  const needed = new Set();
  for (const file of globSync(`${name}/src/**/*.{ts,tsx}`, { cwd: packages }))
    for (const [, list, entry] of read(file).matchAll(
      /^import \{([^}]*)\} from "@vera-ui\/react(?:\/([\w-]+))?"/gm,
    ))
      for (const each of namesIn(list)) needed.add(entry ?? groupOf.get(each));
  // Every app has the core already: it is part of the base.
  needed.delete("core");
  for (const group of [...needed].sort()) {
    const line = `@import "@vera-ui/react/theme/${group}.css";`;
    if (read(theme).includes(`\n${line}`)) continue;
    missing += 1;
    console.error(`packages/${theme} needs ${line}`);
  }
}
if (missing) process.exit(1);
