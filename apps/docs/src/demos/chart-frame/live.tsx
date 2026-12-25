import { ChartFrame, LineChart } from "@vera-ui/react";
import { MONEY, payroll } from "../business";

export default function Example() {
  return (
    <ChartFrame
      title="Net Pay by Month"
      help="Gross pay after tax and deductions, for everyone paid in the month."
      footer="From Payroll, updated every night"
    >
      <LineChart
        data={payroll}
        x="month"
        series={[{ key: "pay", name: "Net Pay" }]}
        format={MONEY}
        unfinished
      />
    </ChartFrame>
  );
}
