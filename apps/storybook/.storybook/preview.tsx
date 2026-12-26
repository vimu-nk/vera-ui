import "@vera-ui/react/fonts.css";
import "./preview.css";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import { definePreview } from "@storybook/react-vite";
import { configureScanner, englishBarcodeWords } from "@vera-ui/barcodes";
import { englishEditorWords } from "@vera-ui/editor";
import { englishMapWords } from "@vera-ui/maps";
import { phoneWords } from "@vera-ui/phone";
import { ConfirmHost, FormatProvider, TooltipProvider } from "@vera-ui/react";
import { englishWords, type WordSettings } from "@vera-ui/react/words";
import { configureRive, riveWords } from "@vera-ui/rive";
import { englishShippingWords } from "@vera-ui/shipping";
import { signatureWords } from "@vera-ui/signature";
import readerFile from "../../../packages/barcodes/node_modules/zxing-wasm/dist/reader/zxing_reader.wasm?url";
import engineFile from "../../../packages/rive/node_modules/@rive-app/canvas-lite/rive.wasm?url";
import { DocsPage } from "./docs-page";

/** What an app would take from the settings of its company. */
const REGIONS = {
  us: { name: "United States, USD", locale: "en-US", currency: "USD" },
  uk: { name: "United Kingdom, GBP", locale: "en-GB", currency: "GBP" },
  germany: { name: "Germany, EUR", locale: "de-DE", currency: "EUR" },
  india: { name: "India, INR", locale: "en-IN", currency: "INR" },
} as const;
const regionOf = (id: unknown) => REGIONS[id as keyof typeof REGIONS] ?? REGIONS.us;

/** Puts ⟦ ⟧ around a built-in word, so words that no app could change stand out without them. */
const marked = (word: unknown): unknown => {
  if (typeof word === "string") return `⟦${word}⟧`;
  if (typeof word === "function") return (...values: unknown[]) => marked(word(...values));
  if (Array.isArray(word)) return word.map(marked);
  return Object.fromEntries(
    Object.entries(word as object).map(([key, each]) => [key, marked(each)]),
  );
};
const MARKED = marked({
  ...englishWords,
  ...englishBarcodeWords,
  ...englishEditorWords,
  ...englishMapWords,
  ...englishShippingWords,
  phone: phoneWords,
  rive: riveWords,
  signature: signatureWords,
}) as WordSettings;

configureScanner({ readerFile });
configureRive({ engineFile });

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  globalTypes: {
    theme: {
      description: "Color theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
    density: {
      description: "Density",
      toolbar: {
        title: "Density",
        icon: "component",
        items: [
          { value: "default", title: "Default density" },
          { value: "compact", title: "Compact density" },
        ],
        dynamicTitle: true,
      },
    },
    motion: {
      description: "Motion",
      toolbar: {
        title: "Motion",
        icon: "lightning",
        items: [
          { value: "full", title: "Full motion" },
          { value: "reduced", title: "Reduced motion" },
        ],
        dynamicTitle: true,
      },
    },
    region: {
      description: "How money, numbers and dates are written",
      toolbar: {
        title: "Region",
        icon: "globe",
        items: Object.entries(REGIONS).map(([value, { name }]) => ({ value, title: name })),
        dynamicTitle: true,
      },
    },
    words: {
      description: "Marks the words that an app can change",
      toolbar: {
        title: "Words",
        icon: "edit",
        items: [
          { value: "english", title: "English Words" },
          { value: "marked", title: "Marked Words" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "light",
    density: "default",
    motion: "full",
    region: "us",
    words: "english",
  },
  decorators: [
    (Story, { globals }) => {
      const root = document.documentElement;
      const { locale, currency } = regionOf(globals.region);
      root.lang = "en-US";
      root.dataset.theme = globals.theme === "dark" ? "dark" : "light";
      root.dataset.density = globals.density === "compact" ? "compact" : "default";
      root.dataset.motion = globals.motion === "reduced" ? "reduced" : "full";
      return (
        <FormatProvider
          locale={locale}
          currency={currency}
          words={globals.words === "marked" ? MARKED : undefined}
        >
          <TooltipProvider>
            <Story />
            <ConfirmHost />
          </TooltipProvider>
        </FormatProvider>
      );
    },
  ],
  parameters: {
    layout: "centered",
    controls: { expanded: true },
    docs: { container: DocsPage },
    // Fail tests on any axe violation, so accessibility problems block a delivery.
    a11y: { test: "error" },
    options: {
      storySort: {
        order: [
          "Introduction",
          "Foundations",
          "Actions",
          "Forms",
          "Feedback",
          "Overlays",
          "Navigation",
          "Layout",
          "Data Display",
          "Data Table",
          "Charts and Metrics",
          "Boards and Schedules",
          "Projects, People and Places",
          "Shipping",
          "Barcodes and Labels",
          "Signatures",
          "Examples",
        ],
      },
    },
  },
  tags: ["autodocs"],
});
