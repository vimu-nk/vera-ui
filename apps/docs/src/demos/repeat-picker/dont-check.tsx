import { Field, NumberInput, Select } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-end gap-2">
      <Field label="Every" className="w-24">
        <NumberInput defaultValue={1} min={1} steppers={false} />
      </Field>
      <Field label="Unit" className="w-32">
        <Select
          defaultValue="month"
          items={[
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
      </Field>
    </div>
  );
}
