import { ChartFrame, ScatterChart } from "@vera-ui/react";
import { students } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Study Hours, Scores and Lessons">
      <ScatterChart
        data={students.slice(0, 20)}
        x={{ key: "hours", name: "Study Hours a Week" }}
        y={{ key: "score", name: "Final Score" }}
        size={{ key: "lessons", name: "Lessons" }}
        name="name"
      />
    </ChartFrame>
  );
}
