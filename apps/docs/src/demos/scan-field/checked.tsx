import { checkCode, ScanField } from "@vera-ui/barcodes";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Product Number" required className="w-80 max-w-full">
      <ScanField kinds={["ean13", "ean8"]} check={(value) => checkCode("ean13", value)} />
    </Field>
  );
}
