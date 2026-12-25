import { Button, type ComparisonFact, ComparisonTable } from "@vera-ui/react";
import { useState } from "react";

interface Van {
  id: string;
  name: string;
  price: number;
  load: number;
  range: number;
  charge: string;
}

const vans: Van[] = [
  { id: "1", name: "Ford E-Transit", price: 47600, load: 1616, range: 315, charge: "34 minutes" },
  { id: "2", name: "Vauxhall Vivaro", price: 39900, load: 1226, range: 330, charge: "34 minutes" },
  { id: "3", name: "Renault Master", price: 44200, load: 1625, range: 460, charge: "30 minutes" },
];
const facts: ComparisonFact<Van>[] = [
  {
    id: "price",
    header: "Price",
    type: "money",
    format: { decimals: 0 },
    better: "lower",
  },
  { id: "load", header: "Can Carry", type: "unit", unit: "kilogram", better: "higher" },
  { id: "range", header: "Range", type: "unit", unit: "kilometer", better: "higher" },
  {
    id: "charge",
    header: "Fast Charging",
    help: "From nearly empty to 80%, at a highway charger.",
  },
];

export default function Example() {
  const [chosen, setChosen] = useState(vans);
  return (
    <ComparisonTable
      label="Vans"
      items={chosen}
      itemId={(van) => van.id}
      itemName={(van) => van.name}
      facts={facts}
      onRemove={(van) => setChosen(chosen.filter((each) => each !== van))}
      itemAction={() => (
        <Button size="sm" variant="secondary">
          Ask for a Quote
        </Button>
      )}
    />
  );
}
