import { Button, Link, SectionMessage, type Tone } from "@vera-ui/react";
import { expect, fn } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/Section Message",
  component: SectionMessage,
  args: {
    tone: "warning",
    title: "Payroll Closes in 2 Days",
    children: "Approve timesheets by Wednesday so this month's pay goes out on time.",
  },
  render: (args) => (
    <div className="w-[32rem] max-w-full">
      <SectionMessage {...args} />
    </div>
  ),
});

export const Default = meta.story({});

const examples: [Tone, string, string][] = [
  ["info", "Exams Start on January 12", "Seat plans are sent to teachers a week before."],
  ["success", "Bay 4 Is Ready", "The service finished early. The vehicle can be collected."],
  ["warning", "Payroll Closes in 2 Days", "Approve timesheets by Wednesday."],
  ["danger", "3 Invoices Couldn't Be Sent", "The customers' email addresses are missing."],
  ["discovery", "Faster Approvals", "You can now approve leave from the notification."],
  ["neutral", "Archived Term", "Changes here won't affect current reports."],
];

export const Tones = meta.story({
  render: () => (
    <div className="flex w-[32rem] max-w-full flex-col gap-3">
      {examples.map(([tone, title, text]) => (
        <SectionMessage key={tone} tone={tone} title={title}>
          {text}
        </SectionMessage>
      ))}
    </div>
  ),
});

export const WithActions = meta.story({
  name: "With Actions",
  args: {
    tone: "danger",
    title: "3 Invoices Couldn't Be Sent",
    children: "The customers' email addresses are missing. Add them, then send again.",
    actions: (
      <>
        <Button size="sm" variant="secondary">
          Fix Addresses
        </Button>
        <Link href="#log">View Send Log</Link>
      </>
    ),
    onDismiss: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    await expect(
      canvas.getByRole("heading", { name: /3 Invoices Couldn't Be Sent/ }),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }));
    await expect(args.onDismiss).toHaveBeenCalled();
  },
});

export const NoTitle = meta.story({
  name: "Without a Title",
  args: { tone: "info", title: undefined, children: "Totals include staff on leave." },
});
