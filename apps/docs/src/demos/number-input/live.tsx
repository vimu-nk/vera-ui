import { Field, NumberInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Overtime Hours" description="Up to 12 hours a week." className="w-56">
      <NumberInput defaultValue={4} min={0} max={12} step={0.5} />
    </Field>
  );
}
