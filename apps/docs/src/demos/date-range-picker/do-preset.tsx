import { DateRangePicker, defaultDatePresets } from "@vera-ui/react";

export default function Example() {
  const [last30] = defaultDatePresets.filter(({ label }) => label === "Last 30 Days");
  return <DateRangePicker aria-label="Period" defaultValue={last30?.range()} />;
}
