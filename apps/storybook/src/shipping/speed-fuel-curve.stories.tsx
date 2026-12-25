import { ChartFrame } from "@vera-ui/react";
import { fuelCurve, SpeedFuelCurve } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const curve = fuelCurve({ speed: 21, fuel: 150 }, { from: 12, to: 24 });
const meta = preview.meta({
  title: "Shipping/Speed and Fuel Curve",
  component: SpeedFuelCurve,
  parameters: { layout: "padded" },
  args: { curve, speed: 19 },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Los Angeles to Savannah" footer="Main engine only, calm sea">
      <SpeedFuelCurve curve={curve} speed={19} actualFuel={118} distance={6700} price={590} />
    </ChartFrame>
  ),
  play: async () => {
    const half = fuelCurve({ speed: 20, fuel: 160 }, { from: 10, to: 20, step: 10 });
    await expect(half[0]?.fuel).toBeCloseTo(20);
  },
});

export const CurveOnly = meta.story({
  name: "Curve Only",
  render: () => (
    <ChartFrame title="Fuel by Speed">
      <SpeedFuelCurve curve={curve} speed={17} />
    </ChartFrame>
  ),
});
