import { type MapPlace, MapView } from "@vera-ui/maps";

const offices: MapPlace[] = [
  { id: "nyc", title: "New York", at: [-74.01, 40.71] },
  { id: "chi", title: "Chicago", at: [-87.63, 41.88] },
  { id: "lon", title: "London", at: [-0.13, 51.51] },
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
