import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Due Date" error="Invalid value." className="w-60">
      <TextInput defaultValue="December 1, 2026" />
    </Field>
  );
}
