import { MapView } from "@vera-ui/maps";
import { sites, towns, zones } from "../map-data";
import { northeast } from "../northeast";

export default function Example() {
  return (
    <MapView
      label="Delivery Areas"
      areas={zones}
      places={sites.slice(0, 3)}
      names={towns}
      land={northeast}
    />
  );
}
