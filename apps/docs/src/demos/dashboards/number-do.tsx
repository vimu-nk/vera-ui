import { KeyFigure } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyFigure
      label="Late Invoices"
      value={14}
      trend={{ change: -0.3, goodWhen: "down", comparison: "on November" }}
    />
  );
}
