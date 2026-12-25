import { ChartFrame, ScatterChart } from "@vera-ui/react";
import { students } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Who Needs Help">
      <ScatterChart
        data={students}
        x={{ key: "hours", name: "Study Hours a Week" }}
        y={{ key: "score", name: "Final Score" }}
        name="name"
        quarters={{
          x: 10,
          y: 60,
          names: ["Quick Learners", "Doing Well", "At Risk", "Working Hard, Needs Help"],
        }}
      />
    </ChartFrame>
  );
}
