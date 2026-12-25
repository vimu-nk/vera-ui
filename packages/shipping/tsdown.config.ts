import { defineConfig } from "tsdown";
import { clientBanner } from "../../scripts/client-code.ts";

export default defineConfig({
  // The map is an entry of its own, so nobody needs `@vera-ui/maps` for the other parts.
  entry: ["src/index.ts", "src/map.ts"],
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
