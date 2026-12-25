import { ChartFrame, ControlChart } from "@vera-ui/react";
import { expect } from "storybook/test";
import preview from "../../.storybook/preview";
import { answerTimes, fridge } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Control Chart",
  component: ControlChart,
  parameters: { layout: "padded" },
  args: { data: [], x: "at" as never, value: "degrees" as never, name: "Temperature" },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame
      title="Cold Store Temperature"
      help="The limits are the ones agreed with the supplier: 2 to 8 °C."
    >
      <ControlChart
        data={fridge}
        x="at"
        value="degrees"
        name="Temperature"
        limits={{ low: 2, middle: 5, high: 8 }}
        format={{ type: "unit", unit: "celsius", decimals: 1 }}
      />
    </ChartFrame>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2 values outside the normal limits.")).toBeVisible();
    await expect(canvas.getByRole("list", { name: "Outside the Limits" })).toBeVisible();
  },
});

export const WorkedOut = meta.story({
  name: "Limits Worked Out",
  render: () => (
    <ChartFrame title="Minutes to Answer a Call">
      <ControlChart
        data={answerTimes}
        x="week"
        value="minutes"
        name="Minutes"
        baseline={18}
        format={{ type: "unit", unit: "minute", decimals: 1 }}
      />
    </ChartFrame>
  ),
});
