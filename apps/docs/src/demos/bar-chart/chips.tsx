import { BarChart } from "@vera-ui/react";
import { MONEY, sales } from "../business";

export default function Example() {
  return (
    <BarChart
      label="Sales by Month"
      data={sales}
      x="month"
      series={[{ key: "sales", name: "Sales" }]}
      format={MONEY}
      bars="chips"
      unfinished
    />
  );
}
