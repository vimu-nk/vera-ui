import { cn, SegmentedControl } from "@vera-ui/react";
import typography from "@vera-ui/tokens/tokens/typography.json";
import { type ReactElement, useState } from "react";

interface Style {
  $description: string;
  $value: { fontSize: string; fontWeight: string };
  $extensions: { "vera.lineHeightPx": number };
}

const SAMPLES: Record<string, string> = {
  label: "Employee ID",
  helper: "Use the ID printed on the pay stub",
  legal: "Amounts are shown in US dollars (USD).",
  "body-compact": "Accounts Payable, Finance",
  body: "Exam results for Grade 11 are ready to review before they go to parents.",
  code: "INV-2026-0418 at 3:05 PM",
  "heading-compact": "Pending Approvals",
  heading: "Quarterly Results",
  display: "Payday, Sorted",
  metric: "94.2%",
};

const GROUPS = {
  Headings: ["heading", "heading-compact"],
  Text: ["body", "body-compact", "label", "helper", "legal"],
  Numbers: ["metric", "code"],
  Display: ["display"],
} as const;

const last = (reference: string) => reference.replace(/[{}]/g, "").split(".").pop() ?? "";
const sizes = typography.font.size as unknown as Record<string, { $value: { value: number } }>;

function stylesOf(family: string): [string, Style][] {
  const found: [string, Style][] = [];
  const walk = (node: Record<string, unknown>, path: string[]) => {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith("$") || !value || typeof value !== "object") continue;
      if ("$value" in value) found.push([[...path, key].join("-"), value as unknown as Style]);
      else walk(value as Record<string, unknown>, [...path, key]);
    }
  };
  walk((typography.type as unknown as Record<string, Record<string, unknown>>)[family] ?? {}, [
    family,
  ]);
  return found;
}

/** Every text style as it looks, with its class and what it is for. */
export function TypeStyles(): ReactElement {
  const [group, setGroup] = useState<keyof typeof GROUPS>("Headings");
  return (
    <div className="my-6">
      <SegmentedControl
        aria-label="Kind of Text"
        value={group}
        onValueChange={(next) => setGroup(next as keyof typeof GROUPS)}
        options={Object.keys(GROUPS).map((name) => ({ value: name, label: name }))}
      />
      <ul className="mt-4 mb-0 list-none border-border-subtle-01 border-t p-0">
        {GROUPS[group].flatMap(stylesOf).map(([name, style]) => (
          <li
            key={name}
            className="m-0 grid items-baseline gap-x-6 gap-y-2 border-border-subtle-01 border-b py-4 md:grid-cols-[minmax(0,1fr)_16rem]"
          >
            <div className={cn(`type-${name}`, "min-w-0 text-balance break-words")}>
              {name.includes("condensed") ? "0 20 40 60 80 100%" : SAMPLES[name.slice(0, -3)]}
            </div>
            <div>
              <code className="bg-transparent p-0 type-code-01">type-{name}</code>
              <div className="type-helper-01 text-text-secondary">
                {sizes[last(style.$value.fontSize)]?.$value.value} on{" "}
                {style.$extensions["vera.lineHeightPx"]} px, {last(style.$value.fontWeight)}
              </div>
              <div className="type-helper-01 text-text-secondary">
                {style.$description.replace(/ (Tabular figures|\(Blend uses this\)).*$/, "")}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
