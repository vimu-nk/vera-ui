import typography from "@vera-ui/tokens/tokens/typography.json";
import type { ReactElement } from "react";
import preview from "../../.storybook/preview";
import { flatten, Page, Section, Token } from "./swatch";

const meta = preview.meta({
  title: "Foundations/Typography",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
});

type Style = {
  $description: string;
  $value: { fontSize: string; fontWeight: string; lineHeight: number };
  $extensions: { "vera.lineHeightPx": number; "vera.numerals": string };
};

const styles = flatten(typography.type as Record<string, unknown>) as [string, Style][];
const sizes = Object.fromEntries(
  Object.entries(typography.font.size)
    .filter(([k]) => !k.startsWith("$"))
    .map(([k, v]) => [k, (v as { $value: { value: number } }).$value.value]),
);

const SAMPLES: Record<string, string> = {
  label: "Employee ID",
  helper: "Use the ID printed on the pay stub",
  legal: "Amounts are shown in US dollars (USD).",
  "body-compact": "Accounts Payable · Finance",
  body: "Exam results for Grade 11 are ready to review before they go to parents.",
  code: "INV-2026-0418 · 3:05 PM",
  "heading-compact": "Pending Approvals",
  heading: "Quarterly Performance",
  display: "Run Your Business, Not Spreadsheets",
  metric: "94.2%",
};

function sample(name: string): string {
  const family = name.split(".")[0] ?? "";
  if (name === "label.condensed.01") return "0 · 20 · 40 · 60 · 80 · 100%";
  return SAMPLES[family] ?? name;
}

const GROUPS: [string, string[]][] = [
  ["Labels, help and small print", ["label", "helper", "legal"]],
  ["Body and code", ["body-compact", "body", "code"]],
  ["Headings", ["heading-compact", "heading"]],
  ["Metric readouts (Vera's own, tabular figures)", ["metric"]],
  ["Display (docs and marketing pages)", ["display"]],
];

function Row({ name, style }: { name: string; style: Style }): ReactElement {
  const size = sizes[style.$value.fontSize.replace(/[{}]/g, "").split(".").pop() ?? ""];
  const weight = style.$value.fontWeight.replace(/[{}]/g, "").split(".").pop();
  return (
    <div className="grid grid-cols-[12rem_1fr_15rem] items-baseline gap-6 border-t border-border-subtle-01 py-4">
      <Token>type-{name.replaceAll(".", "-")}</Token>
      <div className={`type-${name.replaceAll(".", "-")} min-w-0 break-words`}>{sample(name)}</div>
      <div>
        <div className="type-code-01">
          {size}/{style.$extensions["vera.lineHeightPx"]} · {weight}
        </div>
        <div className="type-helper-01 text-text-secondary">{style.$description}</div>
      </div>
    </div>
  );
}

export const Styles = meta.story({
  name: "Text styles",
  render: () => (
    <Page
      title="Typography"
      lead="IBM Plex only: Sans for everything, Mono for IDs, times and code, and Sans Condensed for chart axes and very dense headers. 14px app base, semibold headings at every size, 30 styles. Titles and actions use Title Case; sentences use normal capitalization."
    >
      <Section
        title="Size scale"
        note="font.size.075 is 12px and font.size.100 is the 14px base; the names leave room to grow."
      >
        <div className="flex flex-wrap items-end gap-6">
          {Object.entries(sizes).map(([k, px]) => (
            <div key={k} className="flex flex-col">
              <span style={{ fontSize: px, lineHeight: 1.1 }} className="font-semibold">
                {px}
              </span>
              <Token>{k}</Token>
            </div>
          ))}
        </div>
      </Section>
      {GROUPS.map(([title, families]) => (
        <Section key={title} title={title}>
          {styles
            .filter(([n]) => families.includes(n.split(".")[0] ?? ""))
            .map(([n, s]) => (
              <Row key={n} name={n} style={s} />
            ))}
        </Section>
      ))}
    </Page>
  ),
});
