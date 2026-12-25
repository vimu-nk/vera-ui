import { ChartFrame, RadarChart } from "@vera-ui/react";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Charts and Metrics/Radar Chart",
  component: RadarChart,
  parameters: { layout: "padded" },
  args: { measures: [], items: [] },
});

const measures = ["On Time", "Quality", "Price", "Service", "Paperwork", "Safety"];
const items = [
  { name: "Lansdowne Freight", values: [4.6, 4.1, 3.2, 4.4, 3.9, 4.7] },
  { name: "Ocean Star", values: [3.4, 4.3, 4.5, 3.1, 4.2, 3.8] },
];

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Two Suppliers Compared" className="max-w-xl">
      <RadarChart measures={measures} items={items} />
    </ChartFrame>
  ),
});
