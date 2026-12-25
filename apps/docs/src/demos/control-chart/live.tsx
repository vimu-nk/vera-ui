import { ChartFrame, ControlChart } from "@vera-ui/react";
import { fridge } from "../business";

export default function Example() {
  return (
    <ChartFrame
      title="Cold Store Temperature"
      help="The limits are the ones agreed with the supplier: 2 to 8 °C."
    >
      <ControlChart
        data={fridge}
        x="at"
        value="degrees"
        name="Temperature"
        limits={{ low: 2, middle: 5, high: 8 }}
        format={{ type: "unit", unit: "celsius", decimals: 1 }}
      />
    </ChartFrame>
  );
}
