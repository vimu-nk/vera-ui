import { EventCalendar } from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, events, hours, ZONE } from "../planning";

export default function Example() {
  const [items, setItems] = useState(events);
  return (
    <EventCalendar
      label="This Week"
      defaultView="week"
      hours={[7, 18]}
      workingHours={hours}
      maxHeight={420}
      items={items}
      timeZone={ZONE}
      onChange={(changes) => setItems(applyMoves(items, changes))}
    />
  );
}
