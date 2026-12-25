import { Field, TimeInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Delivery" description="We deliver from 8 to 12." className="w-60">
      <TimeInput step={15} listStart="08:00" listEnd="12:00" />
    </Field>
  );
}
