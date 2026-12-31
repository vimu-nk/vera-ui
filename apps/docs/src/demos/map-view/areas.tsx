import { MapView } from "@vera-ui/maps";
import { sites, towns, zones } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <MapView
        label="Delivery Areas"
        areas={zones}
        places={sites.slice(0, 3)}
        names={towns}
        land={northeast}
      />
    </StreetMaps>
  );
}
