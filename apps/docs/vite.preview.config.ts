import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { EARLY_SCRIPT } from "./src/lib/look.ts";
import { alias, shared } from "./vite.shared.ts";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * The website as one page that runs without a server, to show it before it has an address of its
 * own. It has relative paths and few files.
 */
export default defineConfig({
  base: "./",
  publicDir: false,
  define: { "import.meta.env.VITE_PREVIEW": "true" },
  plugins: [
    ...shared({ texts: false }),
    react(),
    {
      name: "vera-docs-early",
      transformIndexHtml: (html) =>
        html.replace("<!--early-->", `<script>${EARLY_SCRIPT}</script>`),
      // The pages belong at the top of the output, not in the folder they are written in.
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          for (const file of Object.values(bundle)) {
            if (file.type !== "asset" || !file.fileName.endsWith(".html")) continue;
            const source = String(file.source).replaceAll('"../assets/', '"./assets/');
            delete bundle[file.fileName];
            this.emitFile({
              type: "asset",
              fileName: file.fileName.replace("preview/", ""),
              source,
            });
          }
        },
      },
    },
  ],
  resolve: { alias },
  build: {
    outDir: here("./dist/preview/"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
    rolldownOptions: {
      input: { index: here("./preview/index.html"), frame: here("./preview/frame.html") },
      output: {
        codeSplitting: {
          groups: [
            { name: "icons", test: /@phosphor-icons/ },
            { name: "base-ui", test: /@base-ui/ },
            { name: "tanstack", test: /@tanstack/ },
            { name: "vera-ui", test: /packages\/react\/dist/ },
            { name: "maplibre", test: /maplibre-gl/ },
            { name: "editor", test: /@tiptap|prosemirror/ },
            { name: "phone", test: /libphonenumber-js/ },
            { name: "codes", test: /bwip-js|zxing-wasm/ },
            {
              name: "add-ons",
              test: /packages\/(?:maps|barcodes|signature|editor|phone|rive|shipping)\/dist/,
            },
            { name: "ready-made", test: /storybook\/src\// },
            { name: "tokens", test: /virtual:tokens/ },
            { name: "examples", test: /src\/demos\// },
            { name: "pages", test: /content\/|virtual:props/ },
          ],
        },
      },
    },
  },
});
