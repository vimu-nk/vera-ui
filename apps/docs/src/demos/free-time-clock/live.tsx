import { ChartFrame } from "@vera-ui/react";
import { FreeTimeClock } from "@vera-ui/shipping";
import { demurrage } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="VERU 482910 6" footer="Import contract, Los Angeles">
      <FreeTimeClock {...demurrage} today="2026-12-17" />
    </ChartFrame>
  );
}
