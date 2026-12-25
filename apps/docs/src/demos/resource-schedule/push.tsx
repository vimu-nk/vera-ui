import { ResourceSchedule } from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, bays, jobs, ZONE } from "../planning";

export default function Example() {
  const [items, setItems] = useState(jobs);
  return (
    <ResourceSchedule
      label="Morning Jobs"
      resourceLabel="Bay"
      resources={bays.slice(0, 2)}
      items={items}
      timeZone={ZONE}
      hours={[7, 18]}
      views={["day"]}
      whenBusy="push"
      onChange={(changes) => setItems(applyMoves(items, changes))}
    />
  );
}
