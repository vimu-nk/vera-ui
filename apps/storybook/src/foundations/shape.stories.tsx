import compact from "@vera-ui/tokens/tokens/density-compact.json";
import density from "@vera-ui/tokens/tokens/density-default.json";
import shape from "@vera-ui/tokens/tokens/shape.json";
import space from "@vera-ui/tokens/tokens/space.json";
import preview from "../../.storybook/preview";
import { flatten, Page, Section, Token } from "./swatch";

const meta = preview.meta({
  title: "Foundations/Space, Shape and Depth",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
});

type Dim = { $value: { value: number } | string };
const px = (t: Dim | undefined): number => (t && typeof t.$value === "object" ? t.$value.value : 0);
const scale = flatten(space.space as Record<string, unknown>) as [string, Dim][];
const sizes = flatten(space.size as Record<string, unknown>) as [string, Dim][];
const semDefault = flatten(density.space as Record<string, unknown>) as [string, Dim][];
const semCompact = Object.fromEntries(flatten(compact.space as Record<string, unknown>)) as Record<
  string,
  Dim
>;
const radii = flatten(shape.radius as Record<string, unknown>) as [string, Dim][];
const SHADOWS: [string, string][] = [
  ["raised", "Cards you can lift or drag, sticky table headers"],
  ["overlay", "Menus, popovers, select lists, date pickers"],
  ["overflow", "Edge hint when content scrolls under a header"],
  ["dialog", "Dialogs, side sheets, the command palette"],
  ["dragged", "An item being dragged: a Kanban card or a table row"],
];
const BREAKPOINTS = Object.entries(space.breakpoint).filter(([k]) => !k.startsWith("$")) as [
  string,
  Dim,
][];
const GRID = space.grid as unknown as Record<
  string,
  { columns: { $value: number }; gutter: Dim; margin: Dim }
>;

export const Tokens = meta.story({
  name: "Space, shape and depth",
  render: () => (
    <Page
      title="Space, Shape and Depth"
      lead="Everything sits on an 8px grid with 2px and 4px half-steps. 32px is the default control height, corners are 4px on controls, 6px on containers and 8px on overlays. Borders separate things on the page; shadows are only for things that float above it."
    >
      <Section
        title="Spacing scale"
        note="space.100 is 8px. Tailwind's own 4px scale stays too, so p-2 is also 8px."
      >
        <div className="grid grid-cols-[8rem_4rem_1fr] items-center gap-x-4 gap-y-1">
          {scale.map(([name, t]) => (
            <div key={name} className="contents">
              <Token>space.{name}</Token>
              <span className="type-code-01">{px(t)}px</span>
              <div className="h-3 rounded-050 bg-interactive" style={{ width: px(t) }} />
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Semantic spacing"
        note="Components use these names. Compact density (toolbar) tightens them all at once."
      >
        <table className="w-full max-w-reading border-collapse type-body-compact-01">
          <thead>
            <tr className="border-b border-border-subtle-01 text-left type-label-01 text-text-secondary">
              <th className="py-2 font-normal">Token</th>
              <th className="py-2 font-normal">Utility</th>
              <th className="py-2 font-normal">Default</th>
              <th className="py-2 font-normal">Compact</th>
            </tr>
          </thead>
          <tbody>
            {semDefault.map(([name, t]) => (
              <tr key={name} className="border-b border-border-subtle-01">
                <td className="py-1.5">
                  <Token>space.{name}</Token>
                </td>
                <td className="py-1.5">
                  <Token>p-{name.replaceAll(".", "-")}</Token>
                </td>
                <td className="py-1.5 tabular-nums">{px(t)}px</td>
                <td className="py-1.5 tabular-nums">{px(semCompact[name])}px</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section
        title="Breakpoints and grid"
        note="Carbon's breakpoints, with a 16-column grid from lg up."
      >
        <div className="grid max-w-reading grid-cols-4 gap-y-1 type-body-compact-01">
          {BREAKPOINTS.map(([name, t]) => (
            <div key={name} className="contents">
              <Token>breakpoint.{name}</Token>
              <span>{px(t)}px and up</span>
              <span>{GRID[name]?.columns.$value} columns</span>
              <span>{px(GRID[name]?.margin)}px margin</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Sizes" note="Controls, icons, avatars, touch targets and table rows.">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-6 gap-y-1">
          {sizes.map(([name, t]) => (
            <div
              key={name}
              className="flex items-center justify-between border-b border-border-subtle-01 py-1.5"
            >
              <Token>size.{name}</Token>
              <span className="type-code-01">{px(t)}px</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Corners">
        <div className="flex flex-wrap gap-5">
          {radii.map(([name]) => (
            <div key={name} className="flex flex-col items-center gap-2">
              <div
                className="size-14 border-2 border-border-interactive bg-interactive-subtle"
                style={{ borderRadius: `var(--vera-radius-${name})` }}
              />
              <Token>{name}</Token>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Shadows"
        note="Only for things that float. Switch to dark: shadows get stronger and surfaces lighter as they rise."
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-6 rounded-container bg-layer-02 p-6">
          {SHADOWS.map(([name, use]) => (
            <div key={name}>
              <div
                className="flex h-20 items-center justify-center rounded-container bg-layer-01"
                style={{ boxShadow: `var(--vera-shadow-${name})` }}
              >
                <Token>shadow-{name}</Token>
              </div>
              <p className="mt-2 type-helper-01 text-text-secondary">{use}</p>
            </div>
          ))}
        </div>
      </Section>
    </Page>
  ),
});
