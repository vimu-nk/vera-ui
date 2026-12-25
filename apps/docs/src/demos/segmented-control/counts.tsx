import { SegmentedControl } from "@vera-ui/react";

export default function Example() {
  return (
    <SegmentedControl
      aria-label="Leave Requests"
      defaultValue="waiting"
      options={[
        { value: "waiting", label: "Waiting", count: 6 },
        { value: "approved", label: "Approved", count: 41 },
        { value: "declined", label: "Declined", count: 3 },
      ]}
    />
  );
}
