import { Field, OneTimeCode } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Code from the Message" description="We sent it to the number ending in 456.">
      <OneTimeCode />
    </Field>
  );
}
