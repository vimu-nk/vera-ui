import { CountryPicker } from "@vera-ui/phone";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Country" className="w-72 max-w-full">
      <CountryPicker defaultValue="US" suggested={["US", "CA", "GB"]} />
    </Field>
  );
}
