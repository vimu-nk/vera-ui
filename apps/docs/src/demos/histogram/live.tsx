import { ChartFrame, Histogram } from "@vera-ui/react";
import { scores } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Math Scores" footer="256 students, December 2026">
      <Histogram
        values={scores}
        step={10}
        noun={["student", "students"]}
        splitAt={40}
        splitNames={["Did Not Pass", "Passed"]}
        lines={[{ at: 40, label: "Passing Score" }]}
      />
    </ChartFrame>
  );
}
