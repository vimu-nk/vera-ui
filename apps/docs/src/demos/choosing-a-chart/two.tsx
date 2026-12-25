import { BarList, ChartFrame, SmallMultiples } from "@vera-ui/react";
import { branchSales, sixBranches } from "../business";

const last = branchSales[branchSales.length - 1];

export default function Example() {
  return (
    <div className="grid gap-4">
      <ChartFrame title="Sales of Each Branch by Month" footer="In thousands of dollars">
        <SmallMultiples data={branchSales} x="month" series={sixBranches} />
      </ChartFrame>
      <ChartFrame title="Sales by Branch in December" footer="In thousands of dollars">
        <BarList
          label="Sales by Branch in December"
          items={sixBranches.map(({ key, name }) => ({ label: name, value: last?.[key] ?? 0 }))}
        />
      </ChartFrame>
    </div>
  );
}
