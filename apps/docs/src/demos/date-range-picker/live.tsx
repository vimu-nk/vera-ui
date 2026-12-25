import { DateRangePicker } from "@vera-ui/react";

export default function Example() {
  return (
    <DateRangePicker
      aria-label="Dates of the Report"
      defaultValue={{ from: new Date(2026, 11, 1), to: new Date(2026, 11, 24) }}
    />
  );
}
