import type * as Rive from "@rive-app/canvas-lite";

export type Engine = Pick<typeof Rive, "Rive" | "RuntimeLoader" | "Layout" | "Fit" | "Alignment">;

export interface RiveSettings {
  /**
   * Where your app serves Rive's engine file. Most build tools find it by themselves. Otherwise
   * copy `@vera-ui/rive/rive.wasm` next to your own files and give its address.
   */
  engineFile?: string;
  /**
   * Another Rive engine, for files that use text, sound or layouts. The built-in one is the
   * smallest and draws shapes only. Give the matching `engineFile` with it:
   * `() => import("@rive-app/canvas")`.
   */
  engine?: () => Promise<unknown>;
}

let settings: RiveSettings = {};
let loading: Promise<Engine> | undefined;

/** Call this once, before the first animation shows. */
export function configureRive(next: RiveSettings): void {
  settings = next;
  loading = undefined;
}

/** Loads Rive once, when the first animation comes near the screen. */
export function loadEngine(): Promise<Engine> {
  loading ??= (async () => {
    const load = settings.engine ?? (() => import("@rive-app/canvas-lite"));
    const got = (await load()) as Engine & { default?: Engine };
    const engine = got.Rive ? got : (got.default as Engine);
    engine.RuntimeLoader.setWasmUrl(
      settings.engineFile ?? new URL("../rive.wasm", import.meta.url).href,
    );
    // Rive would ask a public server otherwise. Nothing leaves your own address.
    engine.RuntimeLoader.setWasmFallbackUrl(null);
    // The player deals with both of these itself.
    engine.Rive.suppressDeprecationWarnings = ["default-state-machine", "state-machine-inputs"];
    await engine.RuntimeLoader.awaitInstance();
    return engine;
  })();
  // A failed download may work the next time.
  loading.catch(() => {
    loading = undefined;
  });
  return loading;
}
