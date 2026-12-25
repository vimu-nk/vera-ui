import { ChartFrame, FlowDiagram } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { flows, money } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Flow Diagram",
  component: FlowDiagram,
  parameters: { layout: "padded" },
  args: { links: flows },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Where Money Comes From and Goes To">
      <FlowDiagram links={flows} format={money} stageNames={["Source", "All", "Use", "Detail"]} />
    </ChartFrame>
  ),
});
