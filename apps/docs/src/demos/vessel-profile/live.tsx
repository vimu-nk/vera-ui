import { ChartFrame } from "@vera-ui/react";
import { VesselProfile } from "@vera-ui/shipping";
import { ports, structures, vesselBays } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Vera Horizon, Voyage 612W" footer="Leaving Los Angeles">
      <VesselProfile
        bays={vesselBays}
        structures={structures}
        ports={ports}
        draft={{ forward: 12.8, aft: 13.4, limit: 14.5 }}
      />
    </ChartFrame>
  );
}
