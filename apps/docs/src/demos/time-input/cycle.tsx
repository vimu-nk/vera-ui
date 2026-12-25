import { Field, TimeInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-4">
      <Field label="In New York" className="w-40">
        <TimeInput defaultValue="14:30" hourCycle={24} />
      </Field>
      <Field label="In Chicago" className="w-48">
        <TimeInput defaultValue="14:30" hourCycle={12} />
      </Field>
    </div>
  );
}
