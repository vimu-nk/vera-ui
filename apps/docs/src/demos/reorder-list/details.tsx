import { ReorderList } from "@vera-ui/react";
import { useState } from "react";

const first = [
  { id: "albany", title: "Albany", description: "8:30 AM, 4 pallets" },
  { id: "hartford", title: "Hartford", description: "11:00 AM, 2 pallets" },
  { id: "providence", title: "Providence", description: "2:15 PM, 7 pallets" },
];

export default function Example() {
  const [stops, setStops] = useState(first);
  const [open, setOpen] = useState("albany");
  const stop = stops.find((each) => each.id === open);
  return (
    <div className="flex w-full gap-6 max-md:flex-col">
      <ReorderList
        label="Stops"
        className="w-72 max-w-full"
        items={stops}
        onReorder={(ids) =>
          setStops(ids.flatMap((id) => stops.find((each) => each.id === id) ?? []))
        }
        selected={open}
        onSelectedChange={setOpen}
      />
      <section aria-label="Stop Details" className="type-body-01">
        <h3 className="type-heading-02">{stop?.title}</h3>
        <p className="text-text-secondary">{stop?.description}</p>
      </section>
    </div>
  );
}
