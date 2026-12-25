import { ScanField } from "@vera-ui/barcodes";
import { Field } from "@vera-ui/react";
import { pretendCamera } from "../pretend-camera";

const sticker = pretendCamera(
  [{ kind: "qr", value: "VW-004821", title: "Forklift 12", tilt: 8, stays: 60 }],
  false,
);

export default function Example() {
  return (
    <Field
      label="Asset Number"
      description="It is on the sticker, under the square code."
      className="w-80 max-w-full"
    >
      <ScanField placeholder="VW-000000" scanLabel="Scan the Sticker" source={sticker} />
    </Field>
  );
}
