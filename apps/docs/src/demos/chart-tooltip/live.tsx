import { ChartTooltip } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartTooltip
      title="December 2026"
      state="So Far"
      active="albany"
      rows={[
        { key: "newYork", name: "New York", value: "94.5%", color: 1 },
        { key: "albany", name: "Albany", value: "93%", color: 2 },
        { key: "baltimore", name: "Baltimore", value: null, color: 3 },
      ]}
      footer="Albany is up 3 points on November"
    />
  );
}
