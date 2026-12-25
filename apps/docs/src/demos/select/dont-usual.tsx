import { Field, Select } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Pay Frequency" className="w-56">
      <Select
        defaultValue="none"
        items={[
          { value: "none", label: "Please Select" },
          { value: "week", label: "Every Week" },
          { value: "month", label: "Every Month" },
        ]}
      />
    </Field>
  );
}
