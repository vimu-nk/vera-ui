import { EventCalendar } from "@vera-ui/react";
import { events, ZONE } from "../planning";

export default function Example() {
  return (
    <EventCalendar
      label="Coming Up"
      defaultView="agenda"
      views={["agenda", "month"]}
      items={events}
      timeZone={ZONE}
    />
  );
}
