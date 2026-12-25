import { Field, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Work Email"
      description="Leave the field to see the message."
      messages={{
        valueMissing: "Add your work email, so we can send the pay stub.",
        typeMismatch: "This address is missing something. It looks like name@vera-works.example.",
      }}
      className="w-80 max-w-full"
    >
      <TextInput type="email" required defaultValue="arthur" />
    </Field>
  );
}
