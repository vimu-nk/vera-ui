import { PhoneInput } from "@vera-ui/phone";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Mobile Number"
      description="The driver calls this number on the day."
      className="w-80 max-w-full"
    >
      <PhoneInput defaultCountry="US" defaultValue="+12125550123" suggested={["US", "CA", "GB"]} />
    </Field>
  );
}
