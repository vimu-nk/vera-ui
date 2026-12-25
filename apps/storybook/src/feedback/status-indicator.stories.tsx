import { Button, type Status, StatusIndicator } from "@vera-ui/react";
import { useState } from "react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Status Indicator",
  component: StatusIndicator,
  args: { status: "success", children: "Running" },
});

export const Default = meta.story({});

const all: [Status, string][] = [
  ["success", "Paid"],
  ["in-progress", "Processing"],
  ["pending", "Awaiting Approval"],
  ["warning", "Low Stock"],
  ["danger", "Failed"],
  ["info", "Scheduled"],
  ["neutral", "Draft"],
  ["discovery", "New Hire"],
  ["stopped", "Stopped"],
];

export const AllStatuses = meta.story({
  name: "All Statuses",
  render: () => (
    <div className="flex flex-col gap-2">
      {all.map(([status, text]) => (
        <StatusIndicator key={status} status={status}>
          {text}
        </StatusIndicator>
      ))}
    </div>
  ),
});

export const Live = meta.story({
  name: "Live, With a Pulse",
  args: { status: "success", pulse: true, children: "Online" },
});

export const Changing = meta.story({
  name: "Changes Flash Once",
  render: () => {
    const [status, setStatus] = useState<Status>("in-progress");
    return (
      <div className="flex items-center gap-4">
        <StatusIndicator status={status}>
          {status === "in-progress" ? "Processing" : status === "success" ? "Paid" : "Failed"}
        </StatusIndicator>
        <Button size="sm" variant="secondary" onClick={() => setStatus("success")}>
          Mark Paid
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setStatus("danger")}>
          Mark Failed
        </Button>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Mark Paid" }));
    await expect(canvas.getByText("Paid")).toBeVisible();
  },
});
