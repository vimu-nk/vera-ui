import { DonutChart } from "@vera-ui/react";
import { SHORT, spending } from "../business";

export default function Example() {
  return (
    <DonutChart
      label="Spending by Department"
      totalLabel="Spent"
      limit={4}
      format={SHORT}
      slices={spending.map((row) => ({ label: row.department, value: row.spent }))}
      className="w-[28rem] max-w-full"
    />
  );
}
