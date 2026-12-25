import { ChartFrame } from "@vera-ui/react";
import { attainedCarbon, CarbonRating, carbonLetter, carbonLimits } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";

const ship = {
  deadweight: 102_000,
  year: 2026,
  co2: 57_400,
  distance: 88_200,
  yearDistance: 96_000,
  history: [
    { year: 2023, attained: 6.42 },
    { year: 2024, attained: 6.61 },
    { year: 2025, attained: 6.48 },
  ],
} as const;
const meta = preview.meta({
  title: "Shipping/Carbon Rating",
  component: CarbonRating,
  parameters: { layout: "padded" },
  args: ship,
});

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="Carbon Rating of Vera Horizon"
      help="The IMO's Carbon Intensity Indicator: grams of CO₂ for each tonne of deadweight and nautical mile."
      footer="From noon reports, January 1 to December 22, 2026"
    >
      <CarbonRating {...ship} />
    </ChartFrame>
  ),
  play: async () => {
    const limits = carbonLimits(102_000, 2026);
    await expect(limits).toHaveLength(4);
    await expect(carbonLetter(attainedCarbon(57_400, 88_200, 102_000), limits)).toMatch(/[A-E]/);
  },
});

export const OverTheLimit = meta.story({
  name: "Over the Limit",
  render: () => (
    <ChartFrame title="Carbon Rating of Vera Meridian">
      <CarbonRating {...ship} co2={68_900} />
    </ChartFrame>
  ),
});
