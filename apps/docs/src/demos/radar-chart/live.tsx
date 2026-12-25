import { ChartFrame, RadarChart } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartFrame title="Two Suppliers Compared">
      <RadarChart
        measures={["On Time", "Quality", "Price", "Service", "Paperwork", "Safety"]}
        items={[
          { name: "Lansdowne Freight", values: [4.6, 4.1, 3.2, 4.4, 3.9, 4.7] },
          { name: "Northline Haulage", values: [3.4, 4.3, 4.5, 3.1, 4.2, 3.8] },
        ]}
      />
    </ChartFrame>
  );
}
