import { MapWithList } from "@vera-ui/maps";
import { fleet, towns, trips } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <MapWithList
        label="Fleet Right Now"
        noun="Vehicles"
        places={fleet}
        routes={trips}
        names={towns}
        land={northeast}
        defaultSelected="t2"
        searchText={(van) => van.driver}
        renderEnd={(van) => `${van.speed} km/h`}
        renderDetails={(van) => `${van.driver}, ${van.load} on board`}
      />
    </StreetMaps>
  );
}
