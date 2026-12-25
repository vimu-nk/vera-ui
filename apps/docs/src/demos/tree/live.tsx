import { Buildings, Factory, Warehouse } from "@phosphor-icons/react";
import { Tree } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [chosen, setChosen] = useState<string | null>("albany");
  return (
    <Tree
      label="Places"
      className="w-72"
      selected={chosen}
      onSelectedChange={setChosen}
      defaultExpanded={["east"]}
      items={[
        {
          id: "east",
          label: "East Coast",
          count: 252,
          children: [
            { id: "albany", label: "Albany Plant", count: 214, icon: Factory },
            { id: "providence", label: "Providence Depot", count: 38, icon: Warehouse },
          ],
        },
        {
          id: "west",
          label: "West",
          count: 12,
          children: [{ id: "denver", label: "Denver Office", count: 12, icon: Buildings }],
        },
      ]}
    />
  );
}
