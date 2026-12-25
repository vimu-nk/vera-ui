import { Field, PasswordInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Password" className="w-72">
      <PasswordInput defaultValue="yellow van in the rain" />
    </Field>
  );
}
