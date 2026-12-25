import { MapTrifold } from "@phosphor-icons/react";
import { ToggleButton } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [map, setMap] = useState(true);
  return (
    <div className="flex w-64 flex-col items-start gap-3">
      <ToggleButton icon={MapTrifold} pressed={map} onPressedChange={setMap}>
        Show Map
      </ToggleButton>
      <p aria-live="polite" className="type-body-01">
        {map ? "14 vans on the map and in the list." : "14 vans in the list only."}
      </p>
    </div>
  );
}
