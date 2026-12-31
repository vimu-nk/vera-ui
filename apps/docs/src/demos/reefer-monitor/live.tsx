import { ChartFrame } from "@vera-ui/react";
import { ReeferMonitor } from "@vera-ui/shipping";
import { NOW, reefers } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Reefers on Board" footer="Read a minute ago">
      <ReeferMonitor containers={reefers} now={NOW} />
    </ChartFrame>
  );
}
