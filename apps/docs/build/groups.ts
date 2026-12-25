import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { brotliCompressSync } from "node:zlib";
import { __unstable__loadDesignSystem, compile, optimize } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import type { Plugin } from "vite";

/** The groups in the order of the website. Core comes with every app, so it goes first. */
const ORDER = [
  "core",
  "actions",
  "forms",
  "feedback",
  "overlays",
  "navigation",
  "data-display",
  "data-table",
  "charts",
  "layout",
  "planning",
] as const;

export interface PartGroup {
  /** Its entry in the package, such as `data-table`. */
  id: string;
  title: string;
  description: string;
  /** Its main parts, by the names that people import. */
  parts: string[];
}

export interface GroupStyles {
  /** The styles of an app that uses no part yet, in kB as they travel. */
  base: number;
  /** The styles of every part. */
  all: number;
  /** For each mix of groups that share class names (one bit for each group), what these weigh. */
  shares: [groups: number, kB: number][];
}

/** Files with a shorter name than their part. */
const LONG: Record<string, string> = { fab: "floating-action-button" };

const REACT = dirname(createRequire(import.meta.url).resolve("@vera-ui/react/package.json"));

const title = (id: string) =>
  id.replace(/(^|-)(\w)/g, (_, dash, letter) => `${dash && " "}${letter.toUpperCase()}`);

export function readGroups(): PartGroup[] {
  const found = globSync("*.ts", { cwd: `${REACT}/src/groups` }).map((file) => file.slice(0, -3));
  const missing = found.filter((id) => !(ORDER as readonly string[]).includes(id));
  if (missing.length) throw new Error(`Add ${missing.join(", ")} to ORDER in build/groups.ts`);
  return ORDER.map((id) => {
    const text = readFileSync(`${REACT}/src/groups/${id}.ts`, "utf8");
    // A file is named after its main part. The pieces of a part, such as DialogContent, are not
    // counted, so the number says what people would say.
    const parts = [...text.matchAll(/^export \{([^}]*)\} from "\.\.\/[^"]*?([^/"]+)";/gm)]
      .flatMap(([, names = "", file = ""]) =>
        names
          .split(",")
          .map((name) => name.trim())
          .filter((name) => name.toLowerCase() === (LONG[file] ?? file).replaceAll("-", "")),
      )
      .filter((name) => /^[A-Z]/.test(name));
    return {
      id,
      title: title(id),
      description: /^\/\/ (.+)$/m.exec(text)?.[1] ?? "",
      parts: parts.sort(),
    };
  });
}

/** Weighs the styles of each group with Tailwind, the way an app would build them. */
async function weigh(): Promise<GroupStyles> {
  const base = dirname(createRequire(import.meta.url).resolve("../package.json"));
  const theme = '@import "tailwindcss" source(none);\n@import "@vera-ui/react/theme/base.css";\n';
  const weight = async (names: string[]) => {
    const { build } = await compile(theme, { base, onDependency: () => {} });
    const { code } = optimize(build(names), { minify: true });
    return brotliCompressSync(code).length / 1024;
  };
  const groups = new Map<string, number>();
  ORDER.forEach((id, bit) => {
    const folder = `${REACT}/dist/theme`;
    const files = [...readFileSync(`${folder}/${id}.css`, "utf8").matchAll(/"([^"]+)"/g)];
    const sources = files.map(([, file = ""]) => {
      const path = resolve(folder, file);
      return { base: dirname(path), pattern: path.slice(dirname(path).length + 1), negated: false };
    });
    for (const name of new Scanner({ sources }).scan())
      groups.set(name, (groups.get(name) ?? 0) | (1 << bit));
  });
  const names = [...groups.keys()];
  const design = await __unstable__loadDesignSystem(theme, { base });
  const lengths = design.candidatesToCss(names).map((css) => css?.length ?? 0);
  const [none, all] = await Promise.all([weight([]), weight(names)]);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  const shares = new Map<number, number>();
  names.forEach((name, at) => {
    const mix = groups.get(name) ?? 0;
    shares.set(mix, (shares.get(mix) ?? 0) + ((lengths[at] ?? 0) / total) * (all - none));
  });
  return {
    base: +none.toFixed(1),
    all: +all.toFixed(1),
    shares: [...shares].filter(([, kB]) => kB > 0).map(([mix, kB]) => [mix, +kB.toFixed(3)]),
  };
}

/** The groups of the main package and what their styles weigh (`virtual:groups`). */
export function groups(): Plugin {
  let styles: Promise<GroupStyles> | undefined;
  return {
    name: "vera-docs-groups",
    resolveId: (id) => (id === "virtual:groups" ? `\0${id}` : undefined),
    async load(id) {
      if (id !== "\0virtual:groups") return;
      styles ??= weigh();
      return `export const groups = ${JSON.stringify(readGroups())};\nexport const styles = ${JSON.stringify(await styles)};`;
    },
  };
}
