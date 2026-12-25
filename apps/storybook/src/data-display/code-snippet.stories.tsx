import { Code, CodeSnippet } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const json = `{
  "employee": "E-10482",
  "month": "2026-12",
  "basic": 1850,
  "allowances": [
    { "name": "Transport", "amount": 120 },
    { "name": "Phone", "amount": 35 }
  ],
  "currency": "USD"
}`;

const meta = preview.meta({
  title: "Data Display/Code Snippet",
  component: CodeSnippet,
  parameters: { layout: "padded" },
  args: { code: json, title: "Create a Pay Stub", language: "JSON" },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({ args: { lineNumbers: true, highlightLines: [4] } });

export const OneLine = meta.story({
  args: { code: "pnpm add @vera-ui/react", title: undefined, language: undefined },
});

const log = Array.from(
  { length: 24 },
  (_, i) =>
    `2026-12-21 08:${String(10 + i).padStart(2, "0")}:04 INFO  payroll  Pay Stub ${1040 + i} written to the archive and queued for email`,
).join("\n");
export const LongLog = meta.story({
  args: { code: log, title: "Payroll Run", language: "Log", maxLines: 6 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Payroll Run" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Show All 24 Lines" }));
    await expect(canvas.getByText(/Pay Stub 1063/)).toBeInTheDocument();
  },
});

export const Wrapped = meta.story({
  args: {
    code: log.split("\n").slice(0, 4).join("\n"),
    title: undefined,
    language: undefined,
    wrap: true,
    lineNumbers: true,
  },
});

/** Colors come from any highlighter you like, one line at a time. */
export const WithColors = meta.story({
  args: {
    highlight: (line) =>
      line.split(/("[^"]*")/).map((part, i) =>
        part.startsWith('"') ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: pieces of one line never move
          <span key={i} className="text-link-primary">
            {part}
          </span>
        ) : (
          part
        ),
      ),
  },
});

export const InASentence = meta.story({
  render: () => (
    <p className="type-body-01">
      Set <Code>currency</Code> on each pay stub, and keep the reference{" "}
      <Code copyable>PAY-2026-12-10482</Code> for support.
    </p>
  ),
});
