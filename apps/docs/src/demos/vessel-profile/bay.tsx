import { ChartFrame } from "@vera-ui/react";
import { BayPlan, VesselProfile } from "@vera-ui/shipping";
import { useState } from "react";
import { bayContainers, bayShape, ports, structures, vesselBays } from "../voyage";

export default function Example() {
  const [bay, setBay] = useState(26);
  return (
    <div className="flex flex-col gap-6">
      <ChartFrame title="Vera Horizon, Voyage 612W">
        <VesselProfile
          bays={vesselBays}
          structures={structures}
          ports={ports}
          selected={bay}
          onSelect={(each) => setBay(each.bay)}
        />
      </ChartFrame>
      <ChartFrame title={`Bay ${bay}`}>
        <BayPlan bay={bay} {...bayShape(bay)} ports={ports} containers={bayContainers(bay)} />
      </ChartFrame>
    </div>
  );
}
