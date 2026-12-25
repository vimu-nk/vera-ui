import { BoxPlot, ChartFrame } from "@vera-ui/react";
import { handling } from "../business";

export default function Example() {
  return (
    <ChartFrame
      title="Time to Clear a Vehicle, by Shift"
      help="The box holds the middle half of all vehicles. The line in it is the one in the middle."
    >
      <BoxPlot
        groups={handling}
        format={{ type: "unit", unit: "minute" }}
        lines={[{ at: 30, label: "Promised", tone: "danger" }]}
      />
    </ChartFrame>
  );
}
