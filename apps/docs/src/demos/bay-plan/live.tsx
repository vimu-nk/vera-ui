import { ChartFrame } from "@vera-ui/react";
import { BayPlan } from "@vera-ui/shipping";
import { bayContainers, deck, hold, ports } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Bay 14" footer="Stowage plan, December 22, 2026">
      <BayPlan
        bay={14}
        deck={deck}
        hold={hold}
        ports={ports}
        containers={bayContainers(14)}
        stackLimits={{ deck: 110, hold: 190 }}
      />
    </ChartFrame>
  );
}
