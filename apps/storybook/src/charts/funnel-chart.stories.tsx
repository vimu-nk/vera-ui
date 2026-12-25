import { ChartFrame, FunnelChart } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { hiring } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Funnel Chart",
  component: FunnelChart,
  parameters: { layout: "padded" },
  args: { stages: hiring },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Hiring This Year" className="max-w-3xl">
      <FunnelChart stages={hiring} />
    </ChartFrame>
  ),
});
