import { MapWithList } from "@vera-ui/maps";
import { KeyValueList } from "@vera-ui/react";
import { sites, towns } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <MapWithList
        label="Our Sites"
        noun="Sites"
        places={sites}
        names={towns}
        land={northeast}
        searchText={(site) => `${site.manager} ${site.area}`}
        renderEnd={(site) => site.people}
        renderDetails={(site) => (
          <KeyValueList
            layout="beside"
            items={[
              { label: "Manager", value: site.manager },
              { label: "Area", value: site.area },
            ]}
          />
        )}
      />
    </StreetMaps>
  );
}
