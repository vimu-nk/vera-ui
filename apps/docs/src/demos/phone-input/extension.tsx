import { PhoneInput } from "@vera-ui/phone";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Office Number" className="w-96 max-w-full">
      <PhoneInput defaultCountry="US" withExtension defaultValue="+13125550123;ext=204" />
    </Field>
  );
}
