import { type ComparisonFact, ComparisonTable } from "@vera-ui/react";

interface Plan {
  name: string;
  price: number;
  people: string;
  support: string;
  storage: string;
}

const plans: Plan[] = [
  { name: "Team", price: 24, people: "Up to 25", support: "By email", storage: "Without limit" },
  {
    name: "Company",
    price: 38,
    people: "Everybody",
    support: "By phone",
    storage: "Without limit",
  },
];
const facts: ComparisonFact<Plan>[] = [
  { id: "price", header: "Each Person, Each Month", type: "money" },
  { id: "people", header: "People" },
  { id: "support", header: "Help" },
  { id: "storage", header: "Storage" },
];

export default function Example() {
  return (
    <ComparisonTable
      label="Plans"
      items={plans}
      itemId={(plan) => plan.name}
      itemName={(plan) => plan.name}
      facts={facts}
      defaultOnlyDifferences
    />
  );
}
