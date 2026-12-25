import { DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks";
import { type PropsWithChildren, useSyncExternalStore } from "react";
import { create } from "storybook/theming";

const root = document.documentElement;
const themeNow = () => (root.dataset.theme === "dark" ? "dark" : "light");
const onTheme = (tell: () => void) => {
  const watch = new MutationObserver(tell);
  watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  return () => watch.disconnect();
};

const dot = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext(
  "2d",
  { willReadFrequently: true },
);

/** A token's color right now as plain rgb: Storybook mixes colors and only reads that. */
function token(name: string): string {
  if (!dot) return "#888888";
  dot.clearRect(0, 0, 1, 1);
  dot.fillStyle = getComputedStyle(root).getPropertyValue(`--vera-${name}`).trim() || "#888888";
  dot.fillRect(0, 0, 1, 1);
  const [r, g, b] = dot.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

/** The docs pages in Vera's own colors and type, following the theme in the toolbar. */
export function DocsPage(props: PropsWithChildren<DocsContainerProps>) {
  const base = useSyncExternalStore(onTheme, themeNow);
  const theme = create({
    base,
    fontBase: '"IBM Plex Sans Variable", sans-serif',
    fontCode: '"IBM Plex Mono", monospace',
    colorPrimary: token("color-interactive"),
    colorSecondary: token("color-interactive"),
    appBg: token("color-background"),
    appContentBg: token("color-background"),
    appPreviewBg: token("color-background"),
    appBorderColor: token("color-border-subtle-01"),
    appBorderRadius: 4,
    textColor: token("color-text-primary"),
    textMutedColor: token("color-text-secondary"),
    barBg: token("color-layer-01"),
    barTextColor: token("color-text-secondary"),
    barSelectedColor: token("color-interactive"),
    inputBg: token("color-layer-01"),
    inputBorder: token("color-border-strong-01"),
    inputTextColor: token("color-text-primary"),
    inputBorderRadius: 4,
  });
  return <DocsContainer {...props} theme={theme} />;
}
