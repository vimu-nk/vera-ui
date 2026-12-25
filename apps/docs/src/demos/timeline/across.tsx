import { Timeline } from "@vera-ui/react";

const day = (date: number) => Date.UTC(2026, 11, date, 9);

export default function Example() {
  return (
    <Timeline
      label="Hiring"
      orientation="horizontal"
      precision="day"
      now={day(18)}
      items={[
        { id: "1", title: "Applied", date: day(2) },
        { id: "2", title: "Interview", date: day(9) },
        { id: "3", title: "Offer", date: day(16) },
        { id: "4", title: "Contract", due: day(21) },
        { id: "5", title: "First Day", due: day(28) },
      ]}
    />
  );
}
