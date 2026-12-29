import { CalendarBlank, Lightning } from "@phosphor-icons/react";
import { Badge, Lozenge, Tag, type Tone } from "@vera-ui/react";
import { expect, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Lozenge",
  component: Lozenge,
  args: { children: "Approved", tone: "success" },
});

export const Default = meta.story({});

const examples: [Tone, string][] = [
  ["neutral", "Draft"],
  ["info", "In Review"],
  ["success", "Approved"],
  ["warning", "Due Soon"],
  ["danger", "Overdue"],
  ["discovery", "New"],
];

export const Tones = meta.story({
  name: "Tones and Appearances",
  render: () => (
    <div className="grid grid-cols-[auto_auto_auto_auto] items-center gap-x-6 gap-y-3">
      <span />
      <span className="type-label-01 text-text-secondary">Subtle</span>
      <span className="type-label-01 text-text-secondary">Bold</span>
      <span className="type-label-01 text-text-secondary">Outline</span>
      {examples.map(([tone, text]) => (
        <div key={tone} className="contents">
          <span className="type-label-01 text-text-secondary capitalize">{tone}</span>
          <Lozenge tone={tone}>{text}</Lozenge>
          <Lozenge tone={tone} appearance="bold">
            {text}
          </Lozenge>
          <Lozenge tone={tone} appearance="outline">
            {text}
          </Lozenge>
        </div>
      ))}
    </div>
  ),
});

export const InContext = meta.story({
  name: "In a List",
  render: () => (
    <ul className="w-96 divide-y divide-border-subtle-01 rounded-container border border-border-subtle-01 bg-layer-01">
      {[
        ["Leave Request · Alice Parker", "success", "Approved"],
        ["Invoice INV-2291 · Northwind", "danger", "Overdue"],
        ["Bay 4 Service · NB-4471", "warning", "Due Soon"],
        ["Exam Results · Grade 10", "neutral", "Draft"],
      ].map(([what, tone, status]) => (
        <li key={what} className="flex items-center justify-between px-4 py-3 type-body-compact-01">
          {what}
          <Lozenge tone={tone as Tone}>{status}</Lozenge>
        </li>
      ))}
    </ul>
  ),
});

export const WithIcon = meta.story({
  name: "With an Icon",
  render: () => (
    <div className="flex gap-2">
      <Lozenge tone="info" icon={CalendarBlank}>
        On Leave
      </Lozenge>
      <Lozenge tone="discovery" appearance="bold" icon={Lightning}>
        Beta
      </Lozenge>
      <Lozenge tone="neutral" size="sm">
        Small
      </Lozenge>
    </div>
  ),
});

export const Truncated = meta.story({
  name: "Long Text Truncates",
  args: { children: "Awaiting Finance Approval", tone: "warning", maxWidth: 120 },
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByText("Awaiting Finance Approval"));
    await waitFor(() =>
      expect(document.querySelector("[data-hint-box]")).toHaveTextContent(
        "Awaiting Finance Approval",
      ),
    );
    await userEvent.unhover(canvas.getByText("Awaiting Finance Approval"));
    // It lingers a moment on the way out, and a half-faded tooltip is no fair test of contrast.
    await waitFor(() => expect(document.querySelector("[data-hint-box]")).toBeNull());
  },
});

/** A column stretches what is in it. Labels and counts stay as wide as their words. */
export const InAColumn = meta.story({
  name: "In a Column",
  render: () => (
    <div data-testid="column" className="flex w-96 flex-col gap-3">
      <Lozenge tone="success">Approved</Lozenge>
      <Tag color="blue">Payroll</Tag>
      <Badge count={12} />
      <Badge count={3}>
        <Lozenge>Inbox</Lozenge>
      </Badge>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const label of canvas.getByTestId("column").children)
      await expect(label.getBoundingClientRect().width).toBeLessThan(100);
  },
});
