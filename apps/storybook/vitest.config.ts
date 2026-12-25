import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig, type TestProjectInlineConfiguration } from "vitest/config";

// Point at a local Chromium when Playwright's own download is unavailable,
// for example VERA_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
const executablePath = process.env.VERA_CHROMIUM;
// The engine to test in: chromium unless VERA_BROWSER says firefox or webkit (Safari's engine).
const engine = (["firefox", "webkit"] as const).find((each) => each === process.env.VERA_BROWSER);
const configDir = fileURLToPath(new URL("./.storybook", import.meta.url));

/** Every story runs as a test, once per theme, with its play function and an axe check. */
function storyProject(theme: "light" | "dark"): TestProjectInlineConfiguration {
  return {
    extends: true,
    plugins: [
      storybookTest({
        configDir,
        storybookScript: "pnpm dev --no-open",
        initialGlobals: { theme },
      }),
    ],
    test: {
      name: `stories (${theme})`,
      browser: {
        enabled: true,
        headless: true,
        provider: playwright(
          executablePath && !engine ? { launchOptions: { executablePath } } : {},
        ),
        instances: [{ browser: engine ?? "chromium" }],
      },
    },
  };
}

export default defineConfig({
  test: { projects: [storyProject("light"), storyProject("dark")] },
});
