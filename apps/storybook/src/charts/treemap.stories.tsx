import { ChartFrame, Treemap } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { costs, money } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Treemap",
  component: Treemap,
  parameters: { layout: "padded" },
  args: { items: costs },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Where the Money Goes">
      <Treemap items={costs} format={money} allLabel="All Spending" />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    const button = canvas.queryByRole("button", { name: /^Engineering/ });
    if (!button) return;
    await userEvent.click(button);
    await expect(await canvas.findByRole("button", { name: "All Spending" })).toBeVisible();
  },
});
