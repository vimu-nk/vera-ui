import { ChartFrame, WaterfallChart } from "@vera-ui/react";
import { SHORT } from "../business";

export default function Example() {
  return (
    <ChartFrame title="From Gross to Net Pay" className="w-96 max-w-full">
      <WaterfallChart
        steps={[
          { label: "Gross Pay", value: 3850, total: true },
          { label: "Tax", value: -559 },
          { label: "Social Security", value: -224 },
          { label: "Pension", value: -193 },
          { label: "Net Pay", total: true },
        ]}
        format={SHORT}
        direction="rows"
      />
    </ChartFrame>
  );
}
