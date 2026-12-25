import { EventCalendar } from "@vera-ui/react";
import { useState } from "react";
import { applyMoves, at, day, events, ZONE } from "../planning";

export default function Example() {
  const [items, setItems] = useState(events);
  return (
    <EventCalendar
      label="Tomorrow"
      defaultView="day"
      defaultDate={day(1)}
      hours={[8, 18]}
      maxHeight={360}
      items={items}
      timeZone={ZONE}
      check={(item, place) =>
        item?.id === "e3" && new Date(place.end) > at(day(1), 13)
          ? "The hall is taken after 1:00 PM."
          : null
      }
      onChange={(changes) => setItems(applyMoves(items, changes))}
    />
  );
}
