import { KeyFigure } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyFigure
      label="Unpaid Invoices"
      value={92_800}
      type="currency"
      trend={{ change: -0.12, goodWhen: "down", comparison: "on last month" }}
      className="w-72 max-w-full"
    />
  );
}
