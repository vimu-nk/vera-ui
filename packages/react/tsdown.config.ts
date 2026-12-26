import { defineConfig } from "tsdown";
import { clientBanner } from "../../scripts/client-code.ts";

export default defineConfig({
  entry: ["src/index.ts", "src/groups/*.ts", "src/chart-kit.ts", "src/kit.ts", "src/words.ts"],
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
