import { ChartFrame, LineChart } from "@vera-ui/react";
import { attendance, branches, PERCENT } from "../business";

export default function Example() {
  return (
    <ChartFrame
      title="Attendance by Branch"
      takeaway="All three branches ended the year above where they started."
      notice="Albany did not send July. Its line has a gap there."
    >
      <LineChart data={attendance} x="month" series={branches} format={PERCENT} />
    </ChartFrame>
  );
}
