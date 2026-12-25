import { SegmentedControl } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="w-72 max-w-full">
      <SegmentedControl
        aria-label="Shift"
        fullWidth
        size="lg"
        options={[
          { value: "early", label: "Early" },
          { value: "late", label: "Late" },
          { value: "night", label: "Night" },
        ]}
      />
    </div>
  );
}
