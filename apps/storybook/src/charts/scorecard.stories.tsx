import { Scorecard } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { scorecard } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Scorecard",
  component: Scorecard,
  parameters: { layout: "padded" },
  args: { label: "Scorecard", groups: scorecard },
});

export const Default = meta.story({
  args: {
    label: "Company Scorecard, December",
    groups: scorecard,
    comparison: "on November",
    historyLabel: "Last 12 Months",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3 of 6")).toBeVisible();
    // A limit has its own words: too much is "Over Limit", not "Behind".
    await expect(canvas.getAllByText("Over Limit").length).toBe(1);
    await expect(canvas.getAllByText("Close").length).toBe(1);
  },
});

export const Narrow = meta.story({
  name: "In a Narrow Space",
  args: Default.input.args,
  render: (args) => (
    <div className="max-w-sm">
      <Scorecard {...args} />
    </div>
  ),
});
