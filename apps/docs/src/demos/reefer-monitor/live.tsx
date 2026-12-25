import { ChartFrame } from "@vera-ui/react";
import { ReeferMonitor } from "@vera-ui/shipping";
import { reefers } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Reefers on Board" footer="Read a minute ago">
      <ReeferMonitor containers={reefers} />
    </ChartFrame>
  );
}
