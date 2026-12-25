import { Field, NumberInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Seats" description="Between 1 and 8 people." className="w-56">
      <NumberInput defaultValue={2} min={1} max={8} />
    </Field>
  );
}
