import { AiLabel, Button } from "@vera-ui/react";
import { expect, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Feedback/AI Label",
  component: AiLabel,
  args: {
    explanation:
      "This summary was written by AI from the last 30 days of attendance. Check the totals before you send it.",
    details: [
      { label: "Source", value: "Attendance, 1–Nov 30, 2026" },
      { label: "Model", value: "Claude" },
    ],
  },
  render: (args) => (
    <div className="flex w-96 flex-col gap-2 rounded-container border border-border-subtle-01 bg-layer-01 p-4">
      <div className="flex items-center gap-2">
        <h3 className="type-heading-compact-01">Attendance Summary</h3>
        <AiLabel {...args} />
      </div>
      <p className="type-body-compact-01 text-text-secondary">
        Attendance rose 4% this month. Most late arrivals were on Mondays in the warehouse team.
      </p>
    </div>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /AI/ }));
    const body = within(document.body);
    await waitFor(() => expect(body.getByText("Made with AI")).toBeVisible());
  },
});

export const WithActions = meta.story({
  name: "With Actions",
  args: {
    title: "Suggested by AI",
    explanation: "AI suggested this category from the receipt. You can keep it or change it.",
    actions: (
      <Button size="sm" variant="secondary">
        Revert to Original
      </Button>
    ),
  },
});
