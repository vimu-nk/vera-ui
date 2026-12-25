import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Badge Number" error="Invalid input." className="w-60 max-w-full">
      <TextInput defaultValue="417" />
    </Field>
  );
}
