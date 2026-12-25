import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Work Email" className="w-60">
      <TextInput type="email" defaultValue="arthur@vera-works.example" />
    </Field>
  );
}
