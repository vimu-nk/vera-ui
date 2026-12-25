import { ChartFrame, RangeBar } from "@vera-ui/react";
import { MONEY } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Monthly Pay by Grade">
      <RangeBar
        items={[
          { label: "Grade 1", from: 1900, to: 2300, mark: 2080, note: "184 people" },
          { label: "Grade 2", from: 2200, to: 2900, mark: 2510, note: "142 people" },
          { label: "Grade 3", from: 2700, to: 3700, mark: 3220, note: "96 people" },
          { label: "Grade 4", from: 3400, to: 5200, mark: 5360, note: "41 people" },
          { label: "Grade 5", from: 4800, to: 7600, mark: 6100, note: "17 people" },
        ]}
        format={MONEY}
        markLabel="Average Now"
      />
    </ChartFrame>
  );
}
