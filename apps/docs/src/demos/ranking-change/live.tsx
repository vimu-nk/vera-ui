import { ChartFrame, RankingChange } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartFrame title="Branches by Customer Score">
      <RankingChange
        periods={["Q1", "Q2", "Q3", "Q4"]}
        items={[
          { label: "New York", values: [92, 95, 97, 99] },
          { label: "Albany", values: [88, 84, 81, 79] },
          { label: "Baltimore", values: [74, 80, 89, 94] },
          { label: "Providence", values: [70, 72, 75, 82] },
          { label: "Raleigh", values: [81, 78, 72, 70] },
          { label: "Boston", values: [62, 66, 70, 69] },
        ]}
      />
    </ChartFrame>
  );
}
