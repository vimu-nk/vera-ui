import { GridFour, MapPin, Path, TrafficSign } from "@phosphor-icons/react";
import { Toolbar } from "@vera-ui/react";
import { useState } from "react";

const layers = [
  { id: "routes", label: "Routes", icon: Path },
  { id: "stops", label: "Stops", icon: MapPin },
  { id: "traffic", label: "Traffic", icon: TrafficSign },
  { id: "zones", label: "Zones", icon: GridFour },
];

export default function Example() {
  const [on, setOn] = useState(["routes", "stops"]);
  const flip = (id: string) =>
    setOn(on.includes(id) ? on.filter((each) => each !== id) : [...on, id]);
  return (
    <div className="w-96 max-w-full">
      <Toolbar
        aria-label="Map Layers"
        framed
        actions={layers.map((layer) => ({
          ...layer,
          showLabel: true,
          pressed: on.includes(layer.id),
          onClick: () => flip(layer.id),
        }))}
      />
    </div>
  );
}
