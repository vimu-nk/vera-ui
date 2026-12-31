import { ChartFrame, FormatProvider } from "@vera-ui/react";
import { ReeferMonitor } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { NOW, reeferList, reefers } from "./data";

const meta = preview.meta({
  title: "Shipping/Reefer Monitor",
  component: ReeferMonitor,
  parameters: { layout: "padded" },
  args: { containers: reefers },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Reefers on Board" footer="Read a minute ago">
      <ReeferMonitor containers={reefers} now={NOW} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/5 of 15 reefers need a look/)).toBeVisible();
    // The reason, and how long it has lasted.
    await expect(canvas.getByText("4.7° Too Warm")).toBeVisible();
    await expect(canvas.getByText("for 6 h 20 min")).toBeVisible();
  },
});

const many = reeferList(240);
export const Hundreds = meta.story({
  render: () => (
    <ChartFrame title="All 240 Reefers" footer="Numbers are degrees away from the set temperature">
      <ReeferMonitor containers={many} size="sm" />
    </ChartFrame>
  ),
});

export const Fahrenheit = meta.story({
  render: () => (
    <FormatProvider units="imperial">
      <ChartFrame title="Reefers on Board">
        <ReeferMonitor containers={reefers.slice(0, 8)} now={NOW} />
      </ChartFrame>
    </FormatProvider>
  ),
});

export const OnPhone = meta.story({
  name: "On a Phone",
  render: () => (
    <div className="max-w-[360px]">
      <ChartFrame title="Reefers on Board">
        <ReeferMonitor containers={reefers} now={NOW} />
      </ChartFrame>
    </div>
  ),
});
