import { SegmentedControl } from "@vera-ui/react";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

export default function Example() {
  return (
    <SegmentedControl
      aria-label="Month"
      size="sm"
      options={months.map((month) => ({ value: month, label: month }))}
    />
  );
}
