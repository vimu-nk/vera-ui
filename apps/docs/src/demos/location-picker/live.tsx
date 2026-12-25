import { LocationPicker } from "@vera-ui/maps";
import { findAddress, nameSpot, towns } from "../map-data";
import { northeast } from "../northeast";

export default function Example() {
  return (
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
  );
}
