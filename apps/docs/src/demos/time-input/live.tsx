import { Field, TimeInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Start of the Shift" className="w-48">
      <TimeInput defaultValue="06:00" />
    </Field>
  );
}
