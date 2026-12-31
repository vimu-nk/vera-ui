import { AreaEditor } from "@vera-ui/maps";
import { towns, zones } from "../map-data";
import { northeast } from "../northeast";

const save = () => new Promise((done) => setTimeout(done, 800));

export default function Example() {
  return (
    <AreaEditor
      label="New Delivery Area"
      areas={zones}
      center={[-75.2, 42]}
      zoom={5.4}
      onSave={save}
      names={towns}
      land={northeast}
      height={360}
    />
  );
}
