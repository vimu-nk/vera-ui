import { MapView } from "@vera-ui/maps";
import { KeyValueList } from "@vera-ui/react";
import { fleet, towns, trips } from "../map-data";
import { northeast } from "../northeast";

export default function Example() {
  return (
    <MapView
      label="Fleet Right Now"
      places={fleet}
      routes={trips}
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
  );
}
