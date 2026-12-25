import { ChartFrame, WaterfallChart } from "@vera-ui/react";
import { SHORT } from "../business";

export default function Example() {
  return (
    <ChartFrame title="What Changed Our Cash" footer="From Finance, November 2026">
      <WaterfallChart
        steps={[
          { label: "Opening Balance", value: 1_200_000, total: true },
          { label: "Customers Paid", value: 1_480_000 },
          { label: "New Loan", value: 400_000 },
          { label: "Salaries", value: -960_000 },
          { label: "Suppliers", value: -580_000 },
          { label: "Tax", value: -210_000 },
          { label: "Closing Balance", total: true },
        ]}
        format={SHORT}
      />
    </ChartFrame>
  );
}
