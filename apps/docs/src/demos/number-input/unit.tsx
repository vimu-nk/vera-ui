import { Field, NumberInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-4">
      <Field label="Distance" className="w-44">
        <NumberInput defaultValue={42} min={0} unit="kilometer" />
      </Field>
      <Field label="Cold Room" className="w-44">
        <NumberInput defaultValue={4} min={-25} max={8} unit="celsius" />
      </Field>
    </div>
  );
}
