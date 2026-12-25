import { Field, PasswordInput, type PasswordRequirement } from "@vera-ui/react";

const rules: PasswordRequirement[] = [
  { label: "At least 14 characters", test: (password) => password.length >= 14 },
  { label: "Not the name of the company", test: (password) => !/vera/i.test(password) },
];

export default function Example() {
  return (
    <Field label="New Password" className="w-72">
      <PasswordInput autoComplete="new-password" defaultValue="vera works" requirements={rules} />
    </Field>
  );
}
