import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Code, Root } from "mdast";
import { createCssVariablesTheme, createHighlighter } from "shiki";
import type { Plugin } from "vite";

const DEMOS = fileURLToPath(new URL("../src/demos/", import.meta.url));

const highlighter = await createHighlighter({
  langs: ["tsx", "ts", "css", "sh", "json", "html"],
  themes: [createCssVariablesTheme({ name: "vera", variablePrefix: "--code-" })],
});

/** One colored piece of a line: its text and the color's short name. */
export type Piece = [text: string, color?: string];

const NAMES: Record<string, string> = {
  bash: "Shell",
  sh: "Shell",
  css: "CSS",
  tsx: "TSX",
  md: "Markdown",
  ts: "TypeScript",
  json: "JSON",
  html: "HTML",
};

export function color(code: string, lang: string): Piece[][] {
  const known = highlighter.getLoadedLanguages().includes(lang) ? lang : "text";
  const { tokens } = highlighter.codeToTokens(code, { lang: known as "tsx", theme: "vera" });
  return tokens.map((line) =>
    line.map(({ content, color }): Piece => {
      const name = /--code-(?:token-)?([\w-]+)/.exec(color ?? "")?.[1];
      return name && name !== "foreground" ? [content, name] : [content];
    }),
  );
}

/** An example's code as readers should see it: what they would paste into their own app. */
export function readDemo(name: string): string {
  return readFileSync(join(DEMOS, `${name}.tsx`), "utf8").trimEnd();
}

/** The code of a ready-made page. The pages live with the stories, where they are tested. */
export function readReadyMade(name: string): string {
  return readFileSync(
    new URL(`../../storybook/src/pages/${name}.tsx`, import.meta.url),
    "utf8",
  ).trimEnd();
}

/** `import code from "./demo.tsx?code"` gives an example's own text, already colored. */
export function codeFiles(): Plugin {
  return {
    name: "vera-docs-code",
    enforce: "pre",
    load(id) {
      const [file, query] = id.split("?");
      if (query !== "code" || !file) return;
      this.addWatchFile(file);
      const code = readFileSync(file, "utf8").trimEnd();
      return `export default ${JSON.stringify({ code, lines: color(code, "tsx") })};`;
    },
  };
}

interface Node {
  type: string;
  name?: string;
  attributes?: { type: string; name: string; value: unknown }[];
  children?: Node[];
}

const attribute = (name: string, value: unknown) => ({
  type: "mdxJsxAttribute",
  name,
  value:
    typeof value === "string"
      ? value
      : {
          type: "mdxJsxAttributeValueExpression",
          value: JSON.stringify(value),
          data: { estree: program([{ type: "ExpressionStatement", expression: literal(value) }]) },
        },
});

const program = (body: unknown[]) => ({
  type: "Program",
  sourceType: "module",
  body,
  comments: [],
});

/** A plain value as syntax, the form that MDX needs. */
function literal(value: unknown): unknown {
  if (Array.isArray(value)) return { type: "ArrayExpression", elements: value.map(literal) };
  if (value && typeof value === "object")
    return {
      type: "ObjectExpression",
      properties: Object.entries(value).map(([key, each]) => ({
        type: "Property",
        kind: "init",
        method: false,
        shorthand: false,
        computed: false,
        key: { type: "Literal", value: key },
        value: literal(each),
      })),
    };
  return { type: "Literal", value };
}

const load = (local: string, from: string) => ({
  type: "mdxjsEsm",
  value: "",
  data: {
    estree: program([
      {
        type: "ImportDeclaration",
        specifiers: [
          { type: "ImportDefaultSpecifier", local: { type: "Identifier", name: local } },
        ],
        source: { type: "Literal", value: from },
        attributes: [],
      },
    ]),
  },
});

const variable = (name: string, local: string) => ({
  type: "mdxJsxAttribute",
  name,
  value: {
    type: "mdxJsxAttributeValueExpression",
    value: local,
    data: {
      estree: program([
        { type: "ExpressionStatement", expression: { type: "Identifier", name: local } },
      ]),
    },
  },
});

/**
 * Lets pages say `<Demo of="button/variants" />`, `<ReadyMade of="list" start="invoices" />` and `<Props of="Button" />` without imports, and
 * colors blocks of code while the site is built, so readers never download a highlighter.
 */
export function remarkVera() {
  return (tree: Root) => {
    const root = tree as unknown as Node;
    const imports: Node[] = [];
    const visit = (node: Node) => {
      node.children?.forEach((child, at) => {
        if (child.type === "code") {
          const { lang, meta, value } = child as unknown as Code;
          const title = /title="([^"]+)"/.exec(meta ?? "")?.[1];
          (node.children as Node[])[at] = {
            type: "mdxJsxFlowElement",
            name: "CodeBlock",
            attributes: [
              attribute("code", value),
              attribute("lines", color(value, lang ?? "text")),
              ...(lang ? [attribute("language", NAMES[lang] ?? lang)] : []),
              ...(title ? [attribute("title", title)] : []),
            ],
            children: [],
          };
          return;
        }
        const of = child.attributes?.find((each) => each.name === "of")?.value;
        if (child.type.startsWith("mdxJsx") && typeof of === "string") {
          const local = `V${imports.length}`;
          if (["Demo", "LiveDemo", "Do", "Dont"].includes(child.name ?? "")) {
            imports.push(
              load(local, `/src/demos/${of}.tsx`),
              load(`${local}Code`, `/src/demos/${of}.tsx?code`),
            );
            child.attributes?.push(variable("part", local), variable("source", `${local}Code`));
          }
          if (child.name === "ReadyMade") {
            imports.push(load(local, `ready-made/${of}.tsx?code`));
            child.attributes?.push(variable("source", local));
          }
          if (child.name === "Props") {
            imports.push(load(local, `virtual:props/${of}`));
            child.attributes?.push(variable("table", local));
          }
        }
        visit(child);
      });
    };
    visit(root);
    root.children?.unshift(...imports);
  };
}
