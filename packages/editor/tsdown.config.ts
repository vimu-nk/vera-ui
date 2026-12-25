import { defineConfig } from "tsdown";
import { clientBanner } from "../../scripts/client-code.ts";

export default defineConfig({
  // Saved text has its own entry, so reading it never loads the editor.
  entry: ["src/index.ts", "src/view.ts"],
  format: "esm",
  platform: "browser",
  // TypeScript 7 has no JS compiler API, so declarations come from the native tsgo compiler.
  dts: { generator: "tsgo", tsconfig: "tsconfig.json" },
  sourcemap: true,
  clean: true,
  // Keep one module per source file so apps only bundle the components they use.
  unbundle: true,
  outputOptions: { banner: clientBanner },
});
