import { Field, TextInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [plate, setPlate] = useState("YE21");
  const short = plate.replaceAll(" ", "").length < 7;
  return (
    <Field
      label="Plate"
      error={short ? "Write the whole plate, such as BCL-9021." : undefined}
      className="w-72"
    >
      <TextInput
        value={plate}
        width={9}
        onChange={(event) => setPlate(event.target.value.toUpperCase())}
      />
    </Field>
  );
}
