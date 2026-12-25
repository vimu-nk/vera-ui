import { Calendar } from "@vera-ui/react";

export default function Example() {
  return <Calendar mode="single" defaultMonth={new Date(2027, 0)} disabled={{ dayOfWeek: [2] }} />;
}
