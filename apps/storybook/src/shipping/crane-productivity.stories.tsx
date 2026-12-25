import { ChartFrame } from "@vera-ui/react";
import { CraneProductivity } from "@vera-ui/shipping";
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
