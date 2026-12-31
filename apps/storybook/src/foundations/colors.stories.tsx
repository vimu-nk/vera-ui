import { Button } from "@vera-ui/react";
import colors from "@vera-ui/tokens/tokens/color.json";
import light from "@vera-ui/tokens/tokens/theme-light.json";
import type { CSSProperties, ReactElement } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { cssVar, flatten, Page, Section, Token } from "./swatch";

const meta = preview.meta({
  title: "Foundations/Color",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
});

const HUES = [
  "blue",
  "gray",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "teal",
  "cyan",
  "purple",
  "magenta",
];
const STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];

type Primitive = { $value: { hex: string } };
const palette = colors.color as unknown as Record<string, Record<string, Primitive>>;

function Ramp({ hue }: { hue: string }): ReactElement {
  return (
    <div className="grid grid-cols-[6rem_repeat(11,1fr)] items-stretch gap-px">
      <div className="flex items-center type-label-02 capitalize">{hue}</div>
      {STEPS.map((step) => {
        const hex = palette[hue]?.[step]?.$value.hex ?? "";
        return (
          <div key={step} className="overflow-hidden rounded-050 border border-border-subtle-01">
            <div className="h-10" style={{ background: `var(--vera-color-${hue}-${step})` }} />
            <div className="bg-layer-01 px-1.5 py-1">
              <div className="type-label-01">{step}</div>
              <div className="type-code-01 text-text-secondary">{hex}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const semantic = flatten(light.color as Record<string, unknown>).map(([name]) => name);
const GROUPS: [string, string][] = [
  ["background", "Backgrounds"],
  ["layer", "Layers"],
  ["field", "Fields"],
  ["border", "Borders"],
  ["text", "Text"],
  ["link", "Links"],
  ["icon", "Icons"],
  ["interactive", "Interactive"],
  ["focus", "Focus, highlight and loading"],
  ["support", "Status (support)"],
  ["accent", "Accents for tags and categories"],
  ["chart", "Charts"],
];
const groupOf = (name: string): string => {
  const first = name.split(".")[0] ?? "";
  if (["highlight", "skeleton", "overlay", "toggle"].includes(first)) return "focus";
  return first;
};

function Swatch({ name }: { name: string }): ReactElement {
  return (
    <div className="flex items-center gap-3 py-1.5">
      <div
        className="size-8 shrink-0 rounded-control border border-border-subtle-01"
        style={{ background: cssVar("color", name) }}
      />
      <Token>{name}</Token>
    </div>
  );
}

function Semantic(): ReactElement {
  return (
    <div className="flex flex-col gap-8">
      {GROUPS.map(([key, title]) => {
        const names = semantic.filter((n) => groupOf(n) === key);
        return (
          <div key={key}>
            <h2 className="type-heading-compact-01">
              {title} <span className="font-normal text-text-secondary">({names.length})</span>
            </h2>
            <div className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-x-6 border-t border-border-subtle-01 pt-2">
              {names.map((n) => (
                <Swatch key={n} name={n} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const Palette = meta.story({
  render: () => (
    <Page
      title="Color"
      lead="Version 4, confirmed on December 31, 2026: eleven hues on one OKLCH lightness ladder, so the same step looks equally light in every hue. Step 600 and darker pass WCAG AA for text on white. Vera blue is blue 700, #2E52AE."
    >
      <Section title="Primitives" note="Raw colors. Components never use them directly.">
        <div className="flex flex-col gap-2">
          {HUES.map((hue) => (
            <Ramp key={hue} hue={hue} />
          ))}
        </div>
      </Section>
    </Page>
  ),
});

export const SemanticColors = meta.story({
  name: "Semantic colors",
  render: () => (
    <Page
      title="Semantic colors"
      lead={`${semantic.length} colors named by job, such as layer.01 or text.secondary. Switch the theme in the toolbar: every swatch changes, the names stay. In Tailwind the utility is the name with dashes, for example bg-layer-01 or text-text-secondary.`}
    >
      <Semantic />
    </Page>
  ),
});

/** Dark works its blues out from the brand color, so a new brand reaches them by itself. */
export const ABrandInDark = meta.story({
  name: "A brand in dark",
  render: () => (
    <div data-theme="dark" className="flex gap-4 bg-background p-6">
      <Button>Vera Blue</Button>
      <div data-theme="dark" style={{ "--vera-color-blue-700": "#14694B" } as CSSProperties}>
        <Button>Pine</Button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const colorOf = (name: string) =>
      getComputedStyle(canvas.getByRole("button", { name })).backgroundColor;
    // Another hue with the same lightness, so white text stays as easy to read.
    await expect(colorOf("Vera Blue")).toMatch(/^oklch\(0\.54 /);
    await expect(colorOf("Pine")).toMatch(/^oklch\(0\.54 /);
    await expect(colorOf("Pine")).not.toBe(colorOf("Vera Blue"));
  },
});
