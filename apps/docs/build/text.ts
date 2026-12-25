import type { Plugin } from "vite";
import { importLine } from "../src/lib/import-line.ts";
import { readDemo, readReadyMade } from "./code.ts";
import { type PropTable, readProps } from "./props.ts";
import { type PageInfo, readPages } from "./site.ts";
import { readTokens } from "./tokens.ts";

const INTRO = `# Vera UI

> An open source React design system for apps that people work in all day: payroll, finance, fleets, schools. Built on Base UI and Tailwind CSS 4.

Install with \`npm install @vera-ui/react @phosphor-icons/react\`, then import \`tailwindcss\`, \`@vera-ui/react/theme.css\` and \`@vera-ui/react/fonts.css\` in your CSS. An app that uses a few parts imports \`@vera-ui/react/theme/base.css\` and one file for each group instead, such as \`@vera-ui/react/theme/forms.css\`. Use token names for looks (\`bg-layer-01\`, \`text-text-secondary\`, \`type-body-01\`), never hex colors.
`;

const SECTIONS = [
  ["get-started", "Get Started"],
  ["foundations", "Foundations"],
  ["personas", "Personas"],
  ["patterns", "Patterns"],
  ["writing", "Writing"],
  ["examples", "Examples"],
  ["components", "Components"],
  ["resources", "Resources"],
] as const;

const settings = ({ rows }: PropTable, title?: string) =>
  [
    ...(title ? [`### ${title}`, ""] : []),
    ...rows.map(
      ({ name, type, description, fallback, required }) =>
        `- \`${name}\` (\`${type}\`${required ? ", required" : ""}${fallback ? `, usually \`${fallback}\`` : ""}): ${description}`,
    ),
  ].join("\n");

const example = (of: string) => `\`\`\`tsx\n${readDemo(of)}\n\`\`\``;
const attribute = (text: string, name: string) =>
  new RegExp(`${name}="([^"]+)"`).exec(text)?.[1] ?? "";

/** Swaps each match for what an async function makes of it. */
async function swap(
  text: string,
  pattern: RegExp,
  make: (match: RegExpMatchArray) => string | Promise<string>,
): Promise<string> {
  const parts: string[] = [];
  let from = 0;
  for (const match of text.matchAll(pattern)) {
    parts.push(text.slice(from, match.index), await make(match));
    from = match.index + match[0].length;
  }
  return parts.join("") + text.slice(from);
}

/** A page as plain Markdown: examples become their code, and settings tables become lists. */
async function toText(page: PageInfo & { body: string }): Promise<string> {
  const titles = new Map(readPages().map(({ url, title }) => [url, title]));
  // Code stays as it is, so it steps aside while the rest is changed.
  const code: string[] = [];
  const aside = (text: string) => `⟦${code.push(text) - 1}⟧`;
  let text = page.body.replace(/```[\s\S]*?```/g, aside);
  text = text.replace(/^import .*;\n/gm, "");
  text = text.replace(/<(?:Live)?Demo ([^>]*)\/>/g, (_, of) => aside(example(attribute(of, "of"))));
  text = text.replace(/<ReadyMade ([^>]*)\/>/g, (_, of) =>
    of.includes("withCode={false}")
      ? ""
      : aside(`\`\`\`tsx\n${readReadyMade(attribute(of, "of"))}\n\`\`\``),
  );
  text = text.replace(
    /<(Do|Dont) ([^>]*)>([\s\S]*?)<\/\1>/g,
    (_, kind, of, words) =>
      `${kind === "Do" ? "**Do.**" : "**Don't.**"} ${words.trim()}\n\n${aside(example(attribute(of, "of")))}\n`,
  );
  text = await swap(text, /<Props ([^>]*)\/>/g, async ([, of = ""]) =>
    settings((await readProps(attribute(of, "of"))).table, attribute(of, "title")),
  );
  text = text.replace(/<Keys rows=\{(\[[\s\S]*?\])\} \/>/g, (_, rows) =>
    (JSON.parse(rows) as [string, string][]).map(([keys, does]) => `- ${keys}: ${does}`).join("\n"),
  );
  text = text.replace(/<Related pages=\{(\[[\s\S]*?\])\} \/>/g, (_, names) =>
    (JSON.parse(names) as string[])
      .map((name) => (name.startsWith("/") ? name : `/components/${name}`))
      .map((url) => {
        if (!titles.has(url)) throw new Error(`${page.url} leads to ${url}, which doesn't exist.`);
        return `- [${titles.get(url)}](${url}.md)`;
      })
      .join("\n"),
  );
  text = text.replace(/<Checklist\s+items=\{(\[[\s\S]*?\])\}\s*\/>/g, (_, items) =>
    (JSON.parse(items.replace(/,\s*\]$/, "]")) as string[])
      .map((item) => `- [ ] ${item}`)
      .join("\n"),
  );
  text = text.replace(/<PersonaParts of="(\w+)" \/>/g, (_, id) =>
    readPages()
      .filter((each) => each.suits?.[id])
      .map((each) => `- [${each.title}](${each.url}.md): ${each.suits?.[id]}`)
      .join("\n"),
  );
  text = text.replace(/<PageList of="([^"]+)" \/>/g, (_, url) =>
    readPages()
      .filter((each) => !each.overview && each.url.startsWith(`${url}/`))
      .map((each) => `- [${each.title}](${each.url}.md): ${each.description}`)
      .join("\n"),
  );
  text = text.replace(/<Note title="([^"]+)">\s*([\s\S]*?)\s*<\/Note>/g, "**$1.** $2");
  text = text.replace(/<TokenBrowser \/>/g, () =>
    readTokens()
      .filter(({ group }) => group !== "Components")
      .map(
        ({ name, value, dark, use }) =>
          `- \`--vera-${name}\`: ${value}${dark ? `, ${dark} in dark` : ""}${use ? ` (${use})` : ""}`,
      )
      .join("\n"),
  );
  text = text.replace(/^<\/?[A-Z]\w*(?: [^>\n]*)?>\n/gm, "");
  text = text.replace(/⟦(\d+)⟧/g, (_, at) => code[Number(at)] ?? "");
  const imported = page.package ? `\n\`${importLine(page)}\`\n` : "";
  return `# ${page.title}\n\n${page.description}\n${imported}\n${text.trim().replace(/\n{3,}/g, "\n\n")}\n`;
}

/** Every text file for assistants, by its address. */
export async function readTexts(): Promise<Map<string, string>> {
  const pages = readPages();
  const files = new Map<string, string>();
  for (const page of pages) files.set(`${page.url.slice(1)}.md`, await toText(page));
  const list = SECTIONS.map(
    ([folder, title]) =>
      `## ${title}\n\n${pages
        .filter(({ url }) => url === `/${folder}` || url.startsWith(`/${folder}/`))
        .map(({ url, title: name, description }) => `- [${name}](${url}.md): ${description}`)
        .join("\n")}`,
  ).join("\n\n");
  files.set("llms.txt", `${INTRO}\n${list}\n`);
  files.set(
    "llms-full.txt",
    `${INTRO}\n${[...files.values()].slice(0, pages.length).join("\n---\n\n")}`,
  );
  return files;
}

/** Writes `/llms.txt`, `/llms-full.txt` and a `.md` twin of every page beside the website. */
export function texts(): Plugin {
  return {
    name: "vera-docs-texts",
    async generateBundle() {
      if (this.environment.name !== "client") return;
      for (const [fileName, source] of await readTexts())
        this.emitFile({ type: "asset", fileName, source });
    },
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.split("?")[0]?.slice(1) ?? "";
        if (!/^(llms(-full)?\.txt|.+\.md)$/.test(path) || path.startsWith("@")) return next();
        const text = (await readTexts()).get(path);
        if (!text) return next();
        response.setHeader("content-type", "text/plain; charset=utf-8");
        response.end(text);
      });
    },
  };
}
