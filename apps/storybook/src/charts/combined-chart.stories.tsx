import { ChartFrame, CombinedChart } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { USD } from "./data";
import { sales } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Combined Chart",
  component: CombinedChart,
  parameters: { layout: "padded" },
  args: { data: [], x: "month" as never, series: [], lines: [] },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Sales Against the Plan">
      <CombinedChart
        data={sales}
        x="month"
        series={[{ key: "sales", name: "Sales" }]}
        lines={[
          { key: "plan", name: "Plan" },
          { key: "before", name: "Last Year" },
        ]}
        format={USD}
        unfinished
      />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    const plan = canvas.getByRole("button", { name: "Plan" });
    await userEvent.click(plan);
    await expect(plan).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(plan);
    await userEvent.unhover(plan);
  },
});
