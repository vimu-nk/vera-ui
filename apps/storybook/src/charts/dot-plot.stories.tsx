import { ChartFrame, DotPlot } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { passRates } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Dot Plot",
  component: DotPlot,
  parameters: { layout: "padded" },
  args: { items: passRates, series: [{ key: "now", name: "2026" }] },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Pass Rate, Last Year to This Year" className="max-w-3xl">
      <DotPlot
        items={passRates}
        series={[
          { key: "before", name: "2025" },
          { key: "now", name: "2026" },
        ]}
        format={{ type: "percent" }}
        sort="gap"
      />
    </ChartFrame>
  ),
});
