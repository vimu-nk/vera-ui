import { ChartFrame, WaterfallChart } from "@vera-ui/react";
import { expect, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";
import { cashChange, money } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Waterfall Chart",
  component: WaterfallChart,
  parameters: { layout: "padded" },
  args: { steps: cashChange },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="What Changed Our Cash" footer="From Finance, November 2026">
      <WaterfallChart steps={cashChange} format={money} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    // The last total adds up the steps before it: 120 + 148 + 40 - 96 - 58 - 21.
    await expect(canvas.getAllByText("133M").length).toBeGreaterThan(0);
    const chart = canvas.getByRole("group", { name: /What Changed Our Cash/ });
    chart.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    await expect(canvas.getAllByText("New Loan").length).toBeGreaterThan(0);
    chart.blur();
  },
});

export const Rows = meta.story({
  render: () => (
    <ChartFrame title="What Changed Our Cash" className="max-w-xl">
      <WaterfallChart steps={cashChange} format={money} direction="rows" />
    </ChartFrame>
  ),
});
