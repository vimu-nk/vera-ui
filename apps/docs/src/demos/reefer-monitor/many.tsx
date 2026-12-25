import { ChartFrame } from "@vera-ui/react";
import { ReeferMonitor } from "@vera-ui/shipping";
import { reeferList } from "../voyage";

const all = reeferList(240);

export default function Example() {
  return (
    <ChartFrame title="All 240 Reefers">
      <ReeferMonitor containers={all} size="sm" />
    </ChartFrame>
  );
}
