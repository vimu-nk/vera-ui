import { PhoneInput } from "@vera-ui/phone";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Emergency Contact" className="w-80 max-w-full">
      <PhoneInput defaultCountry="US" countries={["US", "CA"]} />
    </Field>
  );
}
