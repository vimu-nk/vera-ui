import { ChartTable } from "@vera-ui/react";
import { attendance, branches, PERCENT } from "../business";

export default function Example() {
  return (
    <ChartTable
      label="Attendance by Branch"
      data={attendance}
      x="month"
      series={branches}
      format={PERCENT}
      maxHeight={320}
    />
  );
}
