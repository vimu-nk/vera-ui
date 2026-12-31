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
      help="The bar is what runs out first on that leg. The others stand under it."
      footer="Voyage 612W, 8,200 TEU"
    >
      <LegUtilization legs={legs} capacity={capacity} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText(/Los Angeles to Savannah/)[0]).toBeInTheDocument();
    await expect(canvas.getByText("Weight, Nearly Full")).toBeVisible();
  },
});

export const OverTheLimit = meta.story({
  name: "Over the Limit",
  render: () => (
    <ChartFrame title="How Full Between Ports">
      <LegUtilization legs={legs} capacity={{ ...capacity, weight: 90_000 }} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Weight, 6% Over")).toBeVisible();
  },
});

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <ChartFrame title="How Full Between Ports">
        <LegUtilization legs={legs} capacity={capacity} />
      </ChartFrame>
    </div>
  ),
});
