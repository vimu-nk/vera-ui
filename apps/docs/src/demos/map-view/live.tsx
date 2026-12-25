import { MapView } from "@vera-ui/maps";
import { KeyValueList } from "@vera-ui/react";
import { sites, towns } from "../map-data";
import { northeast } from "../northeast";

export default function Example() {
  return (
    <MapView
      label="Our Sites"
      places={sites}
      names={towns}
      land={northeast}
      renderDetails={(site) => (
        <KeyValueList
          layout="beside"
          items={[
            { label: "People", value: site.people },
            { label: "Manager", value: site.manager },
          ]}
        />
      )}
    />
  );
}
