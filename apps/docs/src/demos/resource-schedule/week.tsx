import { ResourceSchedule } from "@vera-ui/react";
import { bays, jobs, ZONE } from "../planning";

export default function Example() {
  return (
    <ResourceSchedule
      label="Workshop This Week"
      resourceLabel="Bay"
      defaultView="week"
      resources={bays}
      items={jobs}
      timeZone={ZONE}
    />
  );
}
