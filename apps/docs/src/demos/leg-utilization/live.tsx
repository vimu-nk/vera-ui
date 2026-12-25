import { ChartFrame } from "@vera-ui/react";
import { LegUtilization } from "@vera-ui/shipping";
import { capacity, legs } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="How Full Between Ports" footer="Voyage 612W, 8,200 TEU">
      <LegUtilization legs={legs} capacity={capacity} />
    </ChartFrame>
  );
}
