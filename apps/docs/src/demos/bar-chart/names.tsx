import { BarChart } from "@vera-ui/react";
import { MONEY, spending } from "../business";

export default function Example() {
  return (
    <BarChart
      label="Spending by Department"
      data={spending}
      x="department"
      series={[{ key: "spent", name: "Spent" }]}
      format={MONEY}
      highlight={(row) => row.department === "Vehicle Maintenance"}
      references={[{ label: "Average", at: "average" }]}
      direction="rows"
    />
  );
}
