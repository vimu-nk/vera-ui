import { Field, Fieldset, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Fieldset legend="Emergency Contact" className="w-60">
      <Field label="Name">
        <TextInput />
      </Field>
      <Field label="Phone">
        <TextInput type="tel" />
      </Field>
    </Fieldset>
  );
}
