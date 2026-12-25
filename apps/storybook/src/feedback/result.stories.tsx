import { Button, Result } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Result",
  component: Result,
  parameters: { layout: "fullscreen" },
  // Taking focus is right on a page of its own, but on the Docs page it would scroll down here.
  render: (args, { viewMode }) => <Result {...args} focusOnMount={viewMode !== "docs"} />,
  args: {
    status: "success",
    title: "Payment Sent",
    children: "$240,500 is on its way to 86 employees. They'll get their pay stubs by email today.",
    actions: (
      <>
        <Button>View Pay Stubs</Button>
        <Button variant="secondary">Back to Payroll</Button>
      </>
    ),
    details: (
      <dl className="grid grid-cols-2 gap-y-1 rounded-container border border-border-subtle-01 bg-layer-01 p-4 type-body-compact-01">
        <dt className="text-text-secondary">Reference</dt>
        <dd className="text-right type-code-01">PAY-2026-11-0042</dd>
        <dt className="text-text-secondary">Pay Date</dt>
        <dd className="text-right">Nov 28, 2026</dd>
      </dl>
    ),
  },
});

export const Success = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Payment Sent" })).toHaveFocus();
  },
});

export const Failed = meta.story({
  args: {
    status: "error",
    title: "Import Failed: 12 Rows Need Fixing",
    children: "Nothing was imported. Fix the rows below, then upload the file again.",
    actions: (
      <>
        <Button>Download Rows to Fix</Button>
        <Button variant="secondary">Upload Again</Button>
      </>
    ),
    details: undefined,
  },
});

export const Warning = meta.story({
  args: {
    status: "warning",
    title: "Class Schedule Published With Gaps",
    children: "3 classes have no room yet. Students will see “Room to Be Confirmed”.",
    details: undefined,
    actions: <Button variant="secondary">Assign Rooms</Button>,
  },
});
