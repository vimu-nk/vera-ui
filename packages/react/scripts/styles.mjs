// Writes one small style file for each group of parts, `dist/theme/<group>.css`. It names the files
// that the group is made of, so Tailwind only makes the class names that these parts use.
import { globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist", import.meta.url));

/** A file and every file of ours that it needs, however far down. */
function filesOf(entry) {
  const found = new Set();
  const visit = (file) => {
    if (found.has(file)) return;
    found.add(file);
    for (const [, path] of readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?"(\.[^"]+)"/g))
      visit(resolve(dirname(file), path));
  };
  visit(entry);
  found.delete(entry);
  // CSS reads "\" as an escape, so the paths need "/", also when built on Windows.
  return [...found].map((file) => relative(dist, file).replaceAll("\\", "/")).sort();
}

const entries = [...globSync("groups/*.js", { cwd: dist }), "chart-kit.js", "kit.js"];
mkdirSync(`${dist}/theme`, { recursive: true });
for (const entry of entries) {
  const lines = filesOf(`${dist}/${entry}`).map((file) => `@source "../${file}";`);
  writeFileSync(`${dist}/theme/${basename(entry, ".js")}.css`, `${lines.join("\n")}\n`);
}
