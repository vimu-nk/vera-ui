import { Banner, Button, OfflineBanner, type Tone } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Banner",
  component: Banner,
  parameters: { layout: "fullscreen" },
  args: {
    tone: "warning",
    title: "Scheduled Maintenance",
    children: "Payroll will be unavailable on Sunday from 1:00 to 3:00 AM.",
  },
});

export const Default = meta.story({});

const lines: [Tone, string, string][] = [
  ["info", "New Tax Year", "Tax codes for 2027 are ready to review."],
  ["success", "Import Finished", "All 2,400 employee records are up to date."],
  ["warning", "Trial Ends in 3 Days", "Choose a plan to keep your data."],
  ["danger", "Card Declined", "Update your payment method to keep your account open."],
  ["discovery", "Try Shift Swaps", "Staff can now swap shifts with approval."],
  ["neutral", "Read Only", "You're viewing an archived term."],
];

export const Tones = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      {lines.map(([tone, title, text]) => (
        <Banner key={tone} tone={tone} title={title}>
          {text}
        </Banner>
      ))}
    </div>
  ),
});

export const WithAction = meta.story({
  name: "With an Action and Dismiss",
  args: {
    tone: "discovery",
    title: "Try Shift Swaps",
    children: "Staff can now swap shifts with a manager's approval.",
    actions: (
      <Button size="sm" variant="secondary">
        Turn On
      </Button>
    ),
    onDismiss: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }));
    await expect(args.onDismiss).toHaveBeenCalled();
  },
});

export const Offline = meta.story({
  name: "Offline and Back Online",
  render: () => {
    const [online, setOnline] = useState(false);
    return (
      <div className="flex flex-col gap-4">
        <OfflineBanner online={online} pending={3} onRetry={() => setOnline(true)} />
        <div className="px-4">
          <Button size="sm" variant="secondary" onClick={() => setOnline((o) => !o)}>
            {online ? "Go Offline" : "Reconnect"}
          </Button>
        </div>
      </div>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "3 changes will be sent when you reconnect.",
    );
    await userEvent.click(canvas.getByRole("button", { name: "Reconnect" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("You're back online.");
  },
});
