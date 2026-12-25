import { defaultPasswordRequirements, Field, PasswordInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="h-60 w-72">
      <Field label="New Password">
        <PasswordInput
          autoComplete="new-password"
          defaultValue="albany2026"
          strength
          requirements={defaultPasswordRequirements}
        />
      </Field>
    </div>
  );
}
