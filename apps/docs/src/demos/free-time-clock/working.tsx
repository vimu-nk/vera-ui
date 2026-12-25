import { ChartFrame } from "@vera-ui/react";
import { FreeTimeClock } from "@vera-ui/shipping";
import { demurrage } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="VERU 306551 2" footer="Working days only">
      <FreeTimeClock
        {...demurrage}
        charge="Detention"
        start="2026-12-18"
        workingDays
        skip={["2026-12-25"]}
        today="2026-12-28"
      />
    </ChartFrame>
  );
}
