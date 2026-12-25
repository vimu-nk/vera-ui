import { RepeatPicker } from "@vera-ui/react";

export default function Example() {
  return (
    <RepeatPicker
      aria-label="Vehicle Check"
      start="2027-01-31"
      defaultValue={{ every: 1, unit: "month", by: "last-day" }}
      className="w-72"
    />
  );
}
