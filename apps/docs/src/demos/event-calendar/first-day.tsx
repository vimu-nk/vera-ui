import { EventCalendar, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";
import { events, ZONE } from "../planning";

const starts = { sunday: 0, monday: 1, saturday: 6 } as const;

export default function Example() {
  const [first, setFirst] = useState<keyof typeof starts>("monday");
  return (
    <EventCalendar
      label="Calendar of the Office"
      weekStartsOn={starts[first]}
      items={events}
      timeZone={ZONE}
      views={["month", "week"]}
      toolbar={
        <SegmentedControl
          aria-label="First Day of the Week"
          value={first}
          onValueChange={(value) => setFirst(value as keyof typeof starts)}
          options={[
            { value: "sunday", label: "Sunday" },
            { value: "monday", label: "Monday" },
            { value: "saturday", label: "Saturday" },
          ]}
        />
      }
    />
  );
}
