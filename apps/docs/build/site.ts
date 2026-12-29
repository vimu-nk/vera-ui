import { globSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { parse } from "yaml";

/** What a page says about itself at the top of its file. */
export interface PageInfo {
  /** The address, such as `/components/button`. */
  url: string;
  /** The file inside `content`, such as `components/button.mdx`. */
  file: string;
  title: string;
  description: string;
  /** Other words people may search for. */
  keywords: string[];
  /** The group inside its section, such as Actions. */
  group?: string;
  /** The first page of a section or a group. Its name in the menu leads here. */
  overview?: boolean;
  /** Its place in the list. */
  order: number;
  /** The package it is imported from. */
  package?: string;
  /** What to import from it. Left out, it is the title without its spaces. */
  parts?: string[];
  /** Which people this part matters to most, and what to watch for. From `content/suits.yaml`. */
  suits?: Record<string, string>;
}

export interface SearchEntry {
  url: string;
  headings: { id: string; label: string }[];
  /** Every different word on the page, so the search finds what no title says. */
  words: string;
}

export const CONTENT = fileURLToPath(new URL("../content/", import.meta.url));

export function readPages(): (PageInfo & { body: string })[] {
  const suits = parse(readFileSync(join(CONTENT, "suits.yaml"), "utf8")) as Record<
    string,
    Record<string, string>
  >;
  return globSync("**/*.mdx", { cwd: CONTENT })
    .map((found) => {
      // Addresses need "/", also on Windows.
      const file = found.replaceAll("\\", "/");
      const text = readFileSync(join(CONTENT, file), "utf8");
      const [, head = "", body = ""] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text) ?? [];
      const data = parse(head) as Partial<PageInfo>;
      if (!data.title || !data.description)
        throw new Error(`${file} needs a title and description`);
      return {
        url: `/${file.replace(/\.mdx$/, "")}`,
        file,
        title: data.title,
        description: data.description,
        // YAML reads 404 as a number, and the search only knows text.
        keywords: (data.keywords ?? []).map(String),
        group: data.group,
        overview: data.overview,
        order: data.order ?? 999,
        package: data.package,
        parts: data.parts,
        suits: file.startsWith("components/") ? suits[file.slice(11, -4)] : undefined,
        body,
      };
    })
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

/** The same ids that Fumadocs gives headings. */
export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`*_]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s/g, "-");

/**
 * The list of pages for the navigation (`virtual:site`) and the words for the search
 * (`virtual:search`, loaded when somebody opens it).
 */
export function site(): Plugin {
  return {
    name: "vera-docs-site",
    resolveId: (id) => (id === "virtual:site" || id === "virtual:search" ? `\0${id}` : undefined),
    load(id) {
      if (id === "\0virtual:site") {
        const pages = readPages().map(({ body: _, ...page }) => page);
        const without = pages.filter((page) => page.group && !page.overview && !page.suits);
        if (without.length)
          console.warn(`Nobody in suits.yaml for: ${without.map(({ title }) => title).join(", ")}`);
        return `export const pages = ${JSON.stringify(pages)};`;
      }
      if (id === "\0virtual:search") {
        const entries: SearchEntry[] = readPages().map(({ url, body }) => {
          const text = body.replace(/```[\s\S]*?```/g, " ").replace(/<[^>]+>/g, " ");
          const words = new Set(text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu));
          const headings = [...body.matchAll(/^#{2,3} (.+)$/gm)].map(([, label = ""]) => ({
            id: slug(label),
            label: label.replace(/[`*]/g, ""),
          }));
          return { url, headings, words: [...words].join(" ") };
        });
        return `export const entries = ${JSON.stringify(entries)};`;
      }
    },
    handleHotUpdate({ file, server }) {
      if (relative(CONTENT, file).startsWith("..")) return;
      for (const id of ["\0virtual:site", "\0virtual:search"]) {
        const found = server.moduleGraph.getModuleById(id);
        if (found) server.moduleGraph.invalidateModule(found);
      }
    },
  };
}
