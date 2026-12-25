import { VesselSchedule } from "@vera-ui/shipping";
import { NOW, sailings, stops } from "../service";

export default function Example() {
  return (
    <VesselSchedule
      label="Pacific Atlantic 2"
      stops={stops}
      sailings={sailings}
      now={NOW}
      defaultView="time"
      timeZone="America/Los_Angeles"
    />
  );
}
