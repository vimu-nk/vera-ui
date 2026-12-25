import { Gauge } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const zones = [
  { to: 60, tone: "neutral", label: "Cold" },
  { to: 95, tone: "success", label: "Normal" },
  { to: 105, tone: "warning", label: "Running Hot" },
  { tone: "danger", label: "Stop Now" },
] as const;
const meta = preview.meta({
  title: "Charts and Metrics/Gauge",
  component: Gauge,
  args: {
    label: "Engine Temperature",
    value: 88,
    min: 40,
    max: 120,
    zones,
    format: { type: "unit", unit: "celsius" },
  },
});

export const Default = meta.story({});

export const Readings = meta.story({
  render: () => (
    <div className="flex flex-wrap items-start justify-center gap-10">
      <Gauge
        label="Cold Room 3"
        value={7.4}
        min={-5}
        max={15}
        format={{ type: "unit", unit: "celsius", decimals: 1 }}
        zones={[
          { to: 0, tone: "warning", label: "Too Cold" },
          { to: 5, tone: "success", label: "Safe" },
          { tone: "danger", label: "Too Warm" },
        ]}
      />
      <Gauge label="Bays in Use" value={0.78} max={1} format={{ type: "percent" }} />
      <Gauge label="Pressure" value={null} zones={zones} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Too Warm")).toBeVisible();
    await expect(canvas.getByText("No Reading")).toBeVisible();
  },
});
