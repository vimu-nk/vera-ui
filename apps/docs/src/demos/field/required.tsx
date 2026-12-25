import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-72 flex-col gap-4">
      <Field label="First Name">
        <TextInput defaultValue="Nicole" />
      </Field>
      <Field label="Last Name">
        <TextInput defaultValue="Parker" />
      </Field>
      <Field label="Second Name" optional>
        <TextInput />
      </Field>
    </div>
  );
}
