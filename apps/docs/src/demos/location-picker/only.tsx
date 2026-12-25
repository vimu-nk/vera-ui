import { LocationPicker } from "@vera-ui/maps";
import { towns } from "../map-data";
import { northeast } from "../northeast";

export default function Example() {
  return (
    <LocationPicker
      label="Where It Happened"
      defaultValue={{ at: [-74.6, 43.3] }}
      center={[-74, 41.9]}
      zoom={5}
      names={towns}
      land={northeast}
    />
  );
}
