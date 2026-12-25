import { BoxPlot, ChartFrame } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { handling } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Box Plot",
  component: BoxPlot,
  parameters: { layout: "padded" },
  args: { groups: handling },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="Time to Clear a Vehicle, by Shift"
      help="The box holds the middle half of all vehicles. The line in it is the one in the middle."
    >
      <BoxPlot
        groups={handling}
        format={{ type: "unit", unit: "minute" }}
        lines={[{ at: 30, label: "Promised", tone: "danger" }]}
      />
    </ChartFrame>
  ),
});

export const Rows = meta.story({
  render: () => (
    <ChartFrame title="Time to Clear a Vehicle, by Shift" className="max-w-xl">
      <BoxPlot groups={handling} format={{ type: "unit", unit: "minute" }} direction="rows" />
    </ChartFrame>
  ),
});
