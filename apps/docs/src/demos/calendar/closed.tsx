import { Calendar } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [day, setDay] = useState<Date>();
  return (
    <Calendar
      mode="single"
      selected={day}
      onSelect={setDay}
      defaultMonth={new Date(2027, 0)}
      disabled={[{ dayOfWeek: [0, 6] }, { from: new Date(2027, 0, 18), to: new Date(2027, 0, 20) }]}
    />
  );
}
