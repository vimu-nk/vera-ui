import { ChartFrame } from "@vera-ui/react";
import { PortRotation } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { NOW, rotation } from "./data";

const meta = preview.meta({
  title: "Shipping/Port Rotation",
  component: PortRotation,
  parameters: { layout: "padded" },
  args: { calls: rotation, now: NOW },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Voyage 612W" footer="Vera Horizon, Asia to Europe">
      <PortRotation calls={rotation} now={NOW} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("Skipped")[0]).toBeVisible();
  },
});

export const PlanAgainstActual = meta.story({
  name: "Plan Against Actual",
  render: () => (
    <ChartFrame title="Voyage 612W on the Clock">
      <PortRotation calls={rotation} now={NOW} view="time" />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("At Sea")).toBeVisible();
  },
});
