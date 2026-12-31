import { JourneyPlayback } from "@vera-ui/maps";
import { north, towns, trip, tripStops } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

export default function Example() {
  return (
    <StreetMaps>
      <JourneyPlayback
        label="MHA-9422 to Portsmouth"
        points={trip.slice(33, 90)}
        stops={tripStops.slice(2, 4)}
        planned={north.slice(8, 20).map(([lng, lat]) => [lng + 0.08, lat] as const)}
        speedLimit={96}
        names={towns}
        land={northeast}
        timeZone="America/New_York"
        defaultTime="2026-12-23T09:10:00-05:00"
        height={320}
      />
    </StreetMaps>
  );
}
