import { ChartFrame, Treemap } from "@vera-ui/react";
import { SHORT } from "../business";

const costs = [
  {
    label: "Engineering",
    children: [
      { label: "Salaries", value: 520_000 },
      { label: "Cloud", value: 210_000 },
      { label: "Licenses", value: 112_000 },
    ],
  },
  {
    label: "Operations",
    children: [
      { label: "Salaries", value: 380_000 },
      { label: "Fuel", value: 140_000 },
      { label: "Rent", value: 95_000 },
    ],
  },
  {
    label: "Maintenance",
    children: [
      { label: "Spare Parts", value: 290_000 },
      { label: "Contractors", value: 188_000 },
    ],
  },
  { label: "Marketing", value: 391_000 },
  { label: "People", value: 186_000 },
  { label: "Legal", value: 64_000 },
];

export default function Example() {
  return (
    <ChartFrame title="Where the Money Goes">
      <Treemap items={costs} format={SHORT} allLabel="All Spending" />
    </ChartFrame>
  );
}
