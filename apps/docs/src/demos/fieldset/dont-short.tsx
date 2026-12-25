import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-60 flex-col gap-4">
      <Field label="Emergency Contact Name">
        <TextInput />
      </Field>
      <Field label="Emergency Contact Phone">
        <TextInput type="tel" />
      </Field>
    </div>
  );
}
