import { ChartFrame, ScatterChart } from "@vera-ui/react";
import { students } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Study Hours and Final Scores">
      <ScatterChart
        data={students}
        x={{ key: "hours", name: "Study Hours a Week" }}
        y={{ key: "score", name: "Final Score" }}
        name="name"
        group="course"
        fit
      />
    </ChartFrame>
  );
}
