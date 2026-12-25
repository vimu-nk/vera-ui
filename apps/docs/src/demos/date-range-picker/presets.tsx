import { DateRangePicker } from "@vera-ui/react";

export default function Example() {
  return (
    <DateRangePicker
      aria-label="Pay Period"
      placeholder="Choose a Pay Period"
      presets={[
        {
          label: "December Pay",
          range: () => ({ from: new Date(2026, 10, 25), to: new Date(2026, 11, 24) }),
        },
        {
          label: "November Pay",
          range: () => ({ from: new Date(2026, 9, 25), to: new Date(2026, 10, 24) }),
        },
      ]}
    />
  );
}
