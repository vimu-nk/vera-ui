import { MapView } from "@vera-ui/maps";
import { sites, towns } from "../map-data";
import { northeast } from "../northeast";

export default function Example() {
  return (
    <MapView
      label="People at Each Site"
      center={[-74.6, 41.6]}
      zoom={5}
      names={towns.map((town) => ({ ...town, kind: town.kind ?? "spot" }))}
      land={northeast}
    >
      {(map) =>
        sites.map((site) => {
          const { x, y } = map.toPixels(site.at);
          const size = 14 + Math.sqrt(site.people) * 2.4;
          return (
            <span
              key={site.id}
              title={`${site.title}, ${site.people} people`}
              className="absolute rounded-full border border-border-interactive bg-interactive opacity-60"
              style={{ width: size, height: size, left: x - size / 2, top: y - size / 2 }}
            />
          );
        })
      }
    </MapView>
  );
}
