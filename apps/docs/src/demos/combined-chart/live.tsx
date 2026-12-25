import { ChartFrame, CombinedChart } from "@vera-ui/react";
import { MONEY, sales } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Sales Against the Plan">
      <CombinedChart
        data={sales}
        x="month"
        series={[{ key: "sales", name: "Sales" }]}
        lines={[
          { key: "plan", name: "Plan" },
          { key: "before", name: "Last Year" },
        ]}
        format={MONEY}
        unfinished
      />
    </ChartFrame>
  );
}
