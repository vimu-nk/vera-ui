import { ResourceSchedule } from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, bays, hours, jobs, ZONE } from "../planning";

export default function Example() {
  const [items, setItems] = useState(jobs);
  return (
    <ResourceSchedule
      label="Workshop"
      resourceLabel="Bay"
      resources={bays}
      items={items}
      timeZone={ZONE}
      hours={[7, 18]}
      workingHours={hours}
      onChange={(changes) => setItems(applyMoves(items, changes))}
    />
  );
}
