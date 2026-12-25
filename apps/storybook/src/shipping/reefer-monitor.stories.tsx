import { ChartFrame, FormatProvider } from "@vera-ui/react";
import { ReeferMonitor } from "@vera-ui/shipping";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { reeferList, reefers } from "./data";

const meta = preview.meta({
  title: "Shipping/Reefer Monitor",
  component: ReeferMonitor,
  parameters: { layout: "padded" },
  args: { containers: reefers },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Reefers on Board" footer="Read a minute ago">
      <ReeferMonitor containers={reefers} />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/4 of 15 reefers need someone now/)).toBeVisible();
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
        <ReeferMonitor containers={reefers.slice(0, 8)} />
      </ChartFrame>
    </FormatProvider>
  ),
});
