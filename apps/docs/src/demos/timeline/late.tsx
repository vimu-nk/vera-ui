import { Timeline } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 11, 20);
const hour = 3_600_000;

export default function Example() {
  return (
    <Timeline
      label="Repair of Press 14"
      className="w-80"
      now={now}
      items={[
        { id: "1", title: "Reported", date: now - 30 * hour },
        {
          id: "2",
          title: "First Try",
          status: "failed",
          date: now - 26 * hour,
          description: "The wrong seal.",
        },
        { id: "3", title: "Part Arrives", due: now - 3 * hour },
        { id: "4", title: "Back at Work", due: now + 5 * hour },
      ]}
    />
  );
}
