import { MapView } from "@vera-ui/maps";
import { KeyValueList } from "@vera-ui/react";
import { fleet, kinds, towns, trips } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <MapView
        label="Fleet Right Now"
        places={fleet}
        routes={trips}
        kinds={kinds}
        names={towns}
        land={northeast}
        defaultSelected="t2"
        renderDetails={(van) => (
          <KeyValueList
            layout="beside"
            items={[
              { label: "Driver", value: van.driver },
              { label: "Load", value: van.load },
            ]}
          />
        )}
      />
    </StreetMaps>
  );
}
