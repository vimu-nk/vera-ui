import { Field, TimeInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Call with Chicago" description="Your time in New York." className="w-60">
      <TimeInput defaultValue="15:00" />
    </Field>
  );
}
