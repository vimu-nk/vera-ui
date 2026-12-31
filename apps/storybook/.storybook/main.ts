import { fileURLToPath } from "node:url";
import { defineMain } from "@storybook/react-vite/node";
import tailwindcss from "@tailwindcss/vite";

const source = (path: string) =>
  fileURLToPath(new URL(`../../../packages/${path}`, import.meta.url));

export default defineMain({
  framework: "@storybook/react-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  // The logo and the icon of the browser tab.
  staticDirs: ["../../docs/public"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y", "@storybook/addon-vitest"],
  // react-docgen reads props without the TypeScript JS API, which TypeScript 7 no longer has.
  typescript: { reactDocgen: "react-docgen" },
  core: { disableTelemetry: true },
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss()];
    // Stories use the source of the library, so edits show up instantly without a rebuild.
    // Keep apostrophes out of comments here: one makes Storybook 11 hang before it starts.
    config.resolve = {
      ...config.resolve,
      alias: [
        { find: /^@vera-ui\/react$/, replacement: source("react/src/index.ts") },
        { find: /^@vera-ui\/react\/chart-kit$/, replacement: source("react/src/chart-kit.ts") },
        { find: /^@vera-ui\/react\/kit$/, replacement: source("react/src/kit.ts") },
        { find: /^@vera-ui\/react\/words$/, replacement: source("react/src/words.ts") },
        { find: /^@vera-ui\/barcodes$/, replacement: source("barcodes/src/index.ts") },
        { find: /^@vera-ui\/signature$/, replacement: source("signature/src/index.ts") },
        { find: /^@vera-ui\/phone$/, replacement: source("phone/src/index.ts") },
        { find: /^@vera-ui\/editor$/, replacement: source("editor/src/index.ts") },
        { find: /^@vera-ui\/editor\/view$/, replacement: source("editor/src/view.ts") },
        { find: /^@vera-ui\/rive\/scenes$/, replacement: source("rive/src/scenes.ts") },
        { find: /^@vera-ui\/rive$/, replacement: source("rive/src/index.ts") },
        { find: /^@vera-ui\/maps$/, replacement: source("maps/src/index.ts") },
        { find: /^@vera-ui\/shipping$/, replacement: source("shipping/src/index.ts") },
        { find: /^@vera-ui\/shipping\/map$/, replacement: source("shipping/src/map.ts") },
        ...(Array.isArray(config.resolve?.alias) ? config.resolve.alias : []),
      ],
    };
    // Shared code goes into a few larger files. One file per icon made hundreds of tiny downloads.
    config.build = {
      ...config.build,
      rolldownOptions: {
        ...config.build?.rolldownOptions,
        output: {
          ...(Array.isArray(config.build?.rolldownOptions?.output)
            ? {}
            : config.build?.rolldownOptions?.output),
          codeSplitting: {
            groups: [
              { name: "icons", test: /@phosphor-icons/ },
              { name: "base-ui", test: /@base-ui/ },
              { name: "tanstack", test: /@tanstack/ },
              { name: "codes", test: /bwip-js|zxing-wasm|uqr/ },
              { name: "writing", test: /@tiptap|prosemirror|libphonenumber/ },
              { name: "motion", test: /@rive-app/ },
              {
                name: "vera-ui",
                test: /packages\/(react|shipping|maps|barcodes|signature|phone|editor|rive)\/src/,
              },
              // One file for each section of the sidebar, rather than one for each page.
              {
                name: (id: string) =>
                  `stories-${/storybook\/src\/([\w-]+)\//.exec(id)?.[1] ?? "introduction"}`,
                test: /apps\/storybook\/src\//,
              },
            ],
          },
        },
      },
    };
    return config;
  },
});
