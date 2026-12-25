import { defineConfig } from "tsdown";
import { clientBanner } from "../../scripts/client-code.ts";

export default defineConfig({
  entry: ["src/index.ts", "src/scenes.ts"],
  format: "esm",
  platform: "browser",
  // TypeScript 7 has no JS compiler API, so declarations come from the native tsgo compiler.
  dts: { generator: "tsgo", tsconfig: "tsconfig.json" },
  sourcemap: true,
  clean: true,
  // Keep one module per source file so apps only bundle the components they use.
  unbundle: true,
  outputOptions: { banner: clientBanner },
  // The engine comes from the app's own address, never from somebody else's server.
  copy: ["node_modules/@rive-app/canvas-lite/rive.wasm"],
});
