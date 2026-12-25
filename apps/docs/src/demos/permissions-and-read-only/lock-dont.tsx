import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Supplier Number" className="w-60 max-w-full">
      <TextInput disabled defaultValue="SUP-0417" />
    </Field>
  );
}
