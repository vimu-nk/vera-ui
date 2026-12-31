import { AreaEditor } from "@vera-ui/maps";
import { sites, towns } from "../map-data";
import { northeast } from "../northeast";
import { StreetMaps } from "../street-maps";

const save = () => new Promise((done) => setTimeout(done, 800));

export default function Example() {
  return (
    <StreetMaps>
      <AreaEditor
        label="Same-Day Delivery"
        defaultValue={{
          label: "Newark and Hoboken",
          border: [
            [-74.24, 40.69],
            [-74.2, 40.79],
            [-74.08, 40.8],
            [-74.02, 40.74],
            [-74.07, 40.68],
          ],
        }}
        places={sites.slice(0, 2)}
        onSave={save}
        names={towns}
        land={northeast}
      />
    </StreetMaps>
  );
}
