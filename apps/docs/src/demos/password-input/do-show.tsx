import { Field, PasswordInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="New Password" className="w-60">
      <PasswordInput
        autoComplete="new-password"
        defaultValue="blue"
        requirements={[
          { label: "At least 12 characters", test: (password) => password.length >= 12 },
        ]}
      />
    </Field>
  );
}
