import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Badge Number"
      error="A badge number has 4 digits, such as 0417."
      className="w-60 max-w-full"
    >
      <TextInput defaultValue="417" />
    </Field>
  );
}
