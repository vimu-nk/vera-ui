import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { readPages } from "./build/site.ts";
import { alias, shared } from "./vite.shared.ts";

// Every page becomes a plain HTML file, so any web host can serve the website.
export default defineConfig({
  plugins: [
    ...shared(),
    tanstackStart({
      prerender: { enabled: true, crawlLinks: false, failOnError: true },
      pages: [
        ...["/", "/frame/", ...readPages().map(({ url }) => `${url}/`)].map((path) => ({ path })),
        { path: "/404/", prerender: { enabled: true, outputPath: "/404.html" } },
      ],
    }),
    react(),
  ],
  resolve: { alias },
});
