import { type MeasureNode, MeasureTree } from "@vera-ui/react";
import { MONEY, SHORT } from "../business";

const root: MeasureNode = {
  id: "margin",
  label: "Operating Margin",
  value: 880_000,
  format: SHORT,
  change: -0.06,
  children: [
    {
      id: "sales",
      label: "Sales",
      value: 4_820_000,
      format: SHORT,
      change: 0.05,
      children: [
        { id: "orders", label: "Orders", value: 60_250, change: 0.07 },
        {
          id: "average",
          label: "Average Order",
          value: 80,
          format: { ...MONEY, decimals: 0 },
          change: -0.02,
          sign: "×",
        },
      ],
    },
    {
      id: "costs",
      label: "Costs",
      value: 3_940_000,
      format: SHORT,
      change: 0.08,
      goodWhen: "down",
      sign: "−",
      children: [
        {
          id: "people",
          label: "People",
          value: 2_140_000,
          format: SHORT,
          change: 0.03,
          goodWhen: "down",
        },
        {
          id: "fuel",
          label: "Fuel",
          value: 570_000,
          format: SHORT,
          change: 0.31,
          goodWhen: "down",
        },
        {
          id: "rest",
          label: "Everything Else",
          value: 1_230_000,
          format: SHORT,
          change: 0.04,
          goodWhen: "down",
        },
      ],
    },
  ],
};

export default function Example() {
  return <MeasureTree label="What Makes Our Margin" root={root} comparison="on last year" />;
}
