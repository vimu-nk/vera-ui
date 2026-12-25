import { Field, NumberInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Travel Budget" className="w-56">
      <NumberInput defaultValue={1250} min={0} steppers={false} format={{ style: "currency" }} />
    </Field>
  );
}
