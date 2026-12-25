import { CapacityRow } from "@vera-ui/react";

export default function Example() {
  return (
    <CapacityRow
      label="Mechanic Hours"
      unit="h"
      spans={[
        { id: "mon", label: "Monday, December 21", used: 31, capacity: 40 },
        { id: "tue", label: "Tuesday, December 22", used: 38, capacity: 40 },
        { id: "wed", label: "Wednesday, December 23", used: 14, capacity: 40 },
        { id: "thu", label: "Thursday, December 24", used: 27, capacity: 20 },
        { id: "fri", label: "Friday, December 25", used: 0, capacity: 0 },
      ]}
    />
  );
}
