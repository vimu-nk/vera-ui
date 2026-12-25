import { ChartFrame, ParetoChart } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { lateReasons } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Pareto Chart",
  component: ParetoChart,
  parameters: { layout: "padded" },
  args: { items: lateReasons },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Why Deliveries Were Late" footer="465 late deliveries since October">
      <ParetoChart items={lateReasons} noun={["reason", "reasons"]} />
    </ChartFrame>
  ),
});
