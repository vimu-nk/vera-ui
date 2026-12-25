import { AreaChart } from "@vera-ui/react";
import { MONEY, payroll } from "../business";

export default function Example() {
  return (
    <AreaChart
      label="Net Pay by Month"
      data={payroll}
      x="month"
      series={[{ key: "pay", name: "Net Pay" }]}
      format={MONEY}
      curve="smooth"
      unfinished
    />
  );
}
