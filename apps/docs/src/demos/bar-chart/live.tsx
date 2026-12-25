import { BarChart } from "@vera-ui/react";
import { MONEY, payroll } from "../business";

export default function Example() {
  return (
    <BarChart
      label="Net Pay by Month"
      data={payroll}
      x="month"
      series={[{ key: "pay", name: "Net Pay" }]}
      format={MONEY}
      references={[{ label: "Budget", at: 450_000 }]}
      unfinished
    />
  );
}
