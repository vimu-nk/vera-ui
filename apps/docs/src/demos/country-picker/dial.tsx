import { CountryPicker } from "@vera-ui/phone";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Country Code" className="w-72 max-w-full">
      <CountryPicker dial defaultValue="US" suggested={["US", "GB"]} />
    </Field>
  );
}
