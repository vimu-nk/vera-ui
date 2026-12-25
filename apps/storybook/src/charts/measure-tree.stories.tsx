import { MeasureTree } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { marginTree } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Measure Tree",
  component: MeasureTree,
  parameters: { layout: "padded" },
  args: { label: "Margin", root: marginTree },
});

export const Default = meta.story({
  args: { label: "What Makes Our Margin", root: marginTree, comparison: "on November" },
  play: async ({ canvas }) => {
    const parts = canvas.getByRole("button", { name: "Parts of Costs" });
    await expect(canvas.getByText("Fuel")).toBeVisible();
    await userEvent.click(parts);
    await expect(canvas.queryByText("Fuel")).not.toBeInTheDocument();
    await userEvent.click(parts);
    await userEvent.unhover(parts);
  },
});

export const List = meta.story({
  name: "In a Narrow Space",
  args: { label: "What Makes Our Margin", root: marginTree, layout: "list" },
  render: (args) => (
    <div className="max-w-sm">
      <MeasureTree {...args} />
    </div>
  ),
});
