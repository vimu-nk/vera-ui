import { ChartFrame } from "@vera-ui/react";
import { BayPlan } from "@vera-ui/shipping";
import { bayContainers, deck, hold, ports } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Bay 14 by Weight">
      <BayPlan
        bay={14}
        deck={deck}
        hold={hold}
        ports={ports}
        containers={bayContainers(14)}
        defaultColorBy="weight"
      />
    </ChartFrame>
  );
}
