import { EventCalendar } from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, events, ZONE } from "../planning";

export default function Example() {
  const [items, setItems] = useState(events);
  return (
    <EventCalendar
      label="Company Calendar"
      items={items}
      timeZone={ZONE}
      onChange={(changes) => setItems(applyMoves(items, changes))}
      onCreate={(place) =>
        setItems([...items, { id: `new-${items.length}`, title: "New Event", ...place }])
      }
    />
  );
}
