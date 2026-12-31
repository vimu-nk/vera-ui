import { JourneyPlayback } from "@vera-ui/maps";
import { towns, trip, tripStops } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <JourneyPlayback
        label="UTT-6173 to Portland"
        points={trip}
        stops={tripStops}
        names={towns}
        land={northeast}
        timeZone="America/New_York"
        defaultTime="2026-12-23T09:30:00-05:00"
      />
    </StreetMaps>
  );
}
