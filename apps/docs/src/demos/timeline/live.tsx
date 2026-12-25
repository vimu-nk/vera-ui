import { Timeline } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 11, 20);
const hour = 3_600_000;

export default function Example() {
  return (
    <Timeline
      label="Order 4471"
      className="w-80"
      now={now}
      items={[
        { id: "1", title: "Packed", date: now - 5 * hour, due: now - 5 * hour },
        {
          id: "2",
          title: "Left Albany",
          description: "Van OSM-9423, Scott Foster",
          date: now - 2 * hour,
        },
        { id: "3", title: "Arrives in Providence", due: now + 2 * hour },
        { id: "4", title: "Signed For", due: now + 3 * hour },
      ]}
    />
  );
}
