import { ChartFrame, ParetoChart } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartFrame title="Why Deliveries Were Late" footer="465 late deliveries since October">
      <ParetoChart
        noun={["reason", "reasons"]}
        items={[
          { label: "Paperwork Missing", value: 164 },
          { label: "Vehicle Not Ready", value: 118 },
          { label: "Loading Bay Full", value: 72 },
          { label: "Driver Absent", value: 47 },
          { label: "Wrong Address", value: 29 },
          { label: "Weather", value: 21 },
          { label: "Other", value: 14 },
        ]}
      />
    </ChartFrame>
  );
}
