import { ChartFrame } from "@vera-ui/react";
import { LegUtilization } from "@vera-ui/shipping";
import { capacity, legs } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="How Full Between Ports">
      <LegUtilization legs={legs} capacity={capacity} direction="rows" />
    </ChartFrame>
  );
}
