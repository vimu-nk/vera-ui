import { ChartFrame, SmallMultiples } from "@vera-ui/react";
import { branchSales, sixBranches } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Sales by Branch" footer="In thousands of dollars">
      <SmallMultiples data={branchSales} x="month" series={sixBranches} />
    </ChartFrame>
  );
}
