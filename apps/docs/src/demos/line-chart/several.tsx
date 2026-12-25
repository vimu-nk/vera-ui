import { LineChart } from "@vera-ui/react";
import { attendance, branches, PERCENT } from "../business";

export default function Example() {
  return (
    <LineChart
      label="Attendance by Branch"
      data={attendance}
      x="month"
      series={branches}
      format={PERCENT}
      references={[{ label: "Target", at: 0.93 }]}
    />
  );
}
