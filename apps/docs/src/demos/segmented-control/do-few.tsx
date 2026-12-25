import { SegmentedControl } from "@vera-ui/react";

export default function Example() {
  return (
    <SegmentedControl
      aria-label="Term"
      options={[
        { value: "1", label: "Term 1" },
        { value: "2", label: "Term 2" },
        { value: "3", label: "Term 3" },
      ]}
    />
  );
}
