import { ChartFrame, DotPlot } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartFrame title="Pass Rate, Last Year to This Year">
      <DotPlot
        items={[
          { label: "Math", values: { before: 0.71, now: 0.83 } },
          { label: "Science", values: { before: 0.84, now: 0.88 } },
          { label: "English", values: { before: 0.92, now: 0.94 } },
          { label: "History", values: { before: 0.9, now: 0.86 } },
          { label: "Geography", values: { before: 0.95, now: 0.97 } },
        ]}
        series={[
          { key: "before", name: "2025" },
          { key: "now", name: "2026" },
        ]}
        format={{ type: "percent" }}
        sort="gap"
      />
    </ChartFrame>
  );
}
