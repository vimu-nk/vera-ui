import { VesselMap } from "@vera-ui/shipping/map";
import { fleetPorts, seas, vessels } from "../vessels";

export default function Example() {
  return (
    <VesselMap
      label="Fleet Right Now"
      vessels={vessels}
      ports={fleetPorts}
      names={seas}
      defaultSelected="horizon"
      height={520}
    />
  );
}
