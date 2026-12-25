import { Field, NumberInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Mileage" className="w-56">
      <NumberInput defaultValue={128400} min={0} steppers={false} unit="kilometer" />
    </Field>
  );
}
