import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { fumadocsMdx } from "fumadocs-mdx/vite";
import type { PluginOption } from "vite";
import { codeFiles, remarkVera } from "./build/code.ts";
import { groups } from "./build/groups.ts";
import { props } from "./build/props.ts";
import { site } from "./build/site.ts";
import { texts } from "./build/text.ts";
import { tokens } from "./build/tokens.ts";

export const alias = [
  { find: /^@\//, replacement: fileURLToPath(new URL("./src/", import.meta.url)) },
  // The examples import the address of the page from the reader's router. Here it is a small one.
  {
    find: "your-router",
    replacement: fileURLToPath(new URL("./src/lib/demo-router.tsx", import.meta.url)),
  },
  // The ready-made pages are written once, for Storybook, and shown here as they are.
  {
    find: /^ready-made\//,
    replacement: fileURLToPath(new URL("../storybook/src/pages/", import.meta.url)),
  },
];

/** What the website and its preview build in the same way. */
export const shared = ({ texts: withTexts = true } = {}): PluginOption[] => [
  site(),
  codeFiles(),
  // Before the settings tables, which stop the type checker when they are done.
  withTexts && texts(),
  props(),
  tokens(),
  groups(),
  fumadocsMdx({
    globalOptions: {
      mdxOptions: {
        rehypeCodeOptions: false,
        remarkImageOptions: false,
        remarkPlugins: (usual) => [...usual, remarkVera],
      },
    },
  }),
  tailwindcss(),
];
