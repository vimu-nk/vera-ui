import { type MapPlace, MapView } from "@vera-ui/maps";

const offices: MapPlace[] = [
  { id: "lon", title: "New York", at: [-74.01, 40.71] },
  { id: "nyc", title: "Chicago", at: [-74.01, 40.71] },
  { id: "chi", title: "Denver", at: [-87.63, 41.88] },
  { id: "sea", title: "Seattle", at: [-122.33, 47.61] },
  {
    id: "anc",
    title: "Anchorage",
    at: [-149.9, 61.22],
    tone: "warning",
    status: "Moves on Friday",
  },
];

export default function Example() {
  return <MapView label="Offices" places={offices} height={360} />;
}
