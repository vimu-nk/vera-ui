import { Kanban, ListBullets, MapTrifold } from "@phosphor-icons/react";
import { SegmentedControl } from "@vera-ui/react";

const options = [
  { value: "list", label: "List", icon: ListBullets },
  { value: "board", label: "Board", icon: Kanban },
  { value: "map", label: "Map", icon: MapTrifold },
];

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <SegmentedControl aria-label="View" options={options} />
      <SegmentedControl aria-label="View, Icons Only" options={options} iconOnly />
    </div>
  );
}
