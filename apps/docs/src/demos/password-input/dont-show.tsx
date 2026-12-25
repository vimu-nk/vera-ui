import { Field, PasswordInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="New Password" error="This password is not allowed." className="w-60">
      <PasswordInput autoComplete="new-password" defaultValue="blue" />
    </Field>
  );
}
