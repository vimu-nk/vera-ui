import { ChartFrame } from "@vera-ui/react";
import { CraneProductivity } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { cranes, NOW } from "./data";

const work = {
  cranes,
  target: 30,
  started: "2026-12-21T23:30:00Z",
  plannedFinish: "2026-12-22T17:00:00Z",
  now: NOW,
} as const;
const meta = preview.meta({
  title: "Shipping/Crane Productivity",
  component: CraneProductivity,
  parameters: { layout: "padded" },
  args: work,
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Cranes on Vera Horizon" footer="South Terminal, Los Angeles">
      <CraneProductivity {...work} />
    </ChartFrame>
  ),
  // The last time was cut into two lines at the end of the scale.
  play: async ({ canvas }) => {
    for (const time of canvas.getAllByText(/^\d+:00\s[AP]M$/)) {
      const range = document.createRange();
      range.selectNodeContents(time);
      await expect(range.getClientRects()).toHaveLength(1);
    }
  },
});

export const OnPlan = meta.story({
  name: "On Plan",
  render: () => (
    <ChartFrame title="Cranes on Vera Horizon">
      <CraneProductivity
        {...work}
        cranes={cranes.map(({ stopped: _, ...crane }) => ({ ...crane, rate: crane.rate + 14 }))}
      />
    </ChartFrame>
  ),
});
