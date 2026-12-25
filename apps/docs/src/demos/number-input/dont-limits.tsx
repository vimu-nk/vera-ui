import { Field, NumberInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Seats" className="w-56">
      <NumberInput defaultValue={8} min={1} max={8} />
    </Field>
  );
}
