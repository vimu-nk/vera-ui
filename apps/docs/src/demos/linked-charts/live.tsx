import { ChartFrame, LineChart, LinkedCharts } from "@vera-ui/react";
import { daily } from "../business";

export default function Example() {
  return (
    <LinkedCharts>
      <div className="flex flex-col gap-4">
        <ChartFrame title="Orders a Day">
          <LineChart
            data={daily}
            x="date"
            series={[{ key: "orders", name: "Orders" }]}
            height={180}
            zoom
          />
        </ChartFrame>
        <ChartFrame title="Problems a Day">
          <LineChart
            data={daily}
            x="date"
            series={[{ key: "problems", name: "Problems", color: 2 }]}
            height={180}
            zoom
          />
        </ChartFrame>
      </div>
    </LinkedCharts>
  );
}
