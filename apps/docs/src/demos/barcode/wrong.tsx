import { Barcode, checkCode } from "@vera-ui/barcodes";
import { Field, TextInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [value, setValue] = useState("9521234543218");
  const problem = checkCode("ean13", value);
  return (
    <div className="flex w-72 max-w-full flex-col gap-4">
      <Field label="Product Number" error={problem ?? undefined}>
        <TextInput value={value} onValueChange={setValue} inputMode="numeric" width={13} />
      </Field>
      {!problem && <Barcode kind="ean13" value={value} />}
    </div>
  );
}
