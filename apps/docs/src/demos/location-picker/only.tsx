import { LocationPicker } from "@vera-ui/maps";
import { towns } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <LocationPicker
        label="Where It Happened"
        defaultValue={{ at: [-74.6, 43.3] }}
        center={[-74, 41.9]}
        zoom={5}
        names={towns}
        land={northeast}
      />
    </StreetMaps>
  );
}
