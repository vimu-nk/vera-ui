import { ChartFrame } from "@vera-ui/react";
import { LegUtilization } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { capacity, legs } from "./data";

const meta = preview.meta({
  title: "Shipping/Leg Utilization",
  component: LegUtilization,
  parameters: { layout: "padded" },
  args: { legs, capacity },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="How Full Between Ports"
      help="The strong bar is what runs out first on that leg."
      footer="Voyage 612W, 8,200 TEU"
    >
      <LegUtilization legs={legs} capacity={capacity} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/Los Angeles to Savannah/)[0]).toBeInTheDocument();
  },
});

export const InRows = meta.story({
  name: "In Rows",
  render: () => (
    <ChartFrame title="How Full Between Ports">
      <LegUtilization legs={legs} capacity={capacity} direction="rows" />
    </ChartFrame>
  ),
});
