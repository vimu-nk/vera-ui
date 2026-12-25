import { ChartFrame, FlowDiagram } from "@vera-ui/react";
import { SHORT } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Where Money Comes From and Goes To">
      <FlowDiagram
        links={[
          { from: "Sales", to: "Income", value: 3_100_000 },
          { from: "Services", to: "Income", value: 1_280_000 },
          { from: "Rentals", to: "Income", value: 440_000 },
          { from: "Income", to: "People", value: 2_140_000 },
          { from: "Income", to: "Operations", value: 1_320_000 },
          { from: "Income", to: "Tax", value: 480_000 },
          { from: "Income", to: "Profit", value: 880_000 },
          { from: "Operations", to: "Fuel", value: 570_000 },
          { from: "Operations", to: "Repairs", value: 460_000 },
          { from: "Operations", to: "Rent", value: 290_000 },
        ]}
        stageNames={["Source", "All", "Use", "Detail"]}
        format={SHORT}
      />
    </ChartFrame>
  );
}
