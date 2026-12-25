import { CodeLabel } from "@vera-ui/barcodes";
import { parcel } from "../codes";

export default function Example() {
  return (
    <div className="flex flex-wrap items-start gap-6">
      <CodeLabel {...parcel} size="parcel" className="rounded-[2px] shadow-raised" />
      <div className="flex flex-col items-start gap-6">
        <CodeLabel
          title="Work Gloves, Size 9"
          note="Shelf B-02"
          code={{ kind: "ean13", value: "9521234500018" }}
          size="shelf"
          className="rounded-[2px] shadow-raised"
        />
        <CodeLabel
          title="Bolt M8"
          code={{ kind: "datamatrix", value: "M8-40-A2" }}
          facts={[{ label: "Bin", value: "C-07" }]}
          size="small"
          className="rounded-[2px] shadow-raised"
        />
      </div>
    </div>
  );
}
