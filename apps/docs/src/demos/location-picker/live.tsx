import { LocationPicker } from "@vera-ui/maps";
import { findAddress, nameSpot, towns } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <LocationPicker
        label="Delivery Address"
        onSearch={findAddress}
        onDescribe={nameSpot}
        useMyLocation
        center={[-74, 41.9]}
        zoom={5}
        names={towns}
        land={northeast}
        name="address"
      />
    </StreetMaps>
  );
}
