import { Calendar } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [day, setDay] = useState<Date | undefined>(new Date(2027, 0, 14));
  return (
    <Calendar mode="single" selected={day} onSelect={setDay} defaultMonth={new Date(2027, 0)} />
  );
}
