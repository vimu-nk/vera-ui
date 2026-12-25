import { Field, TimeInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Arrival" description='Try "930", then leave the field.' className="w-60">
      <TimeInput />
    </Field>
  );
}
