import { Calendar } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [days, setDays] = useState<{ from: Date | undefined; to?: Date }>();
  return (
    <Calendar
      mode="range"
      numberOfMonths={2}
      defaultMonth={new Date(2027, 0)}
      selected={days}
      onSelect={setDays}
    />
  );
}
