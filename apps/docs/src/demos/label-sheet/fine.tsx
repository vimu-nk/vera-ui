import { LabelSheet } from "@vera-ui/barcodes";
import { parcel } from "../codes";

export default function Example() {
  return (
    <LabelSheet
      title="Pallet Labels"
      size="small"
      labels={[
        {
          ...parcel,
          id: "pallet",
          code: { kind: "gs1-128", value: "(01)09521234543213(17)271231(10)B2041" },
        },
      ]}
    />
  );
}
