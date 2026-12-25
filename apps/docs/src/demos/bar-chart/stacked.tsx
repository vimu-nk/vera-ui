import { BarChart } from "@vera-ui/react";
import { exams } from "../business";

export default function Example() {
  return (
    <BarChart
      label="Exam Results by Subject"
      data={exams}
      x="subject"
      xLabel="Subject"
      series={[
        { key: "passed", name: "Passed" },
        { key: "failed", name: "Failed" },
        { key: "absent", name: "Absent", color: "other" },
      ]}
      layout="stacked"
    />
  );
}
