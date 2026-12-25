import { Field, Select } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Department" className="w-64">
      <Select
        placeholder="Choose a Department"
        items={[
          { value: "finance", label: "Finance" },
          { value: "people", label: "People and Culture" },
          { value: "operations", label: "Operations" },
          { value: "workshop", label: "Workshop" },
          { value: "it", label: "Technology" },
        ]}
      />
    </Field>
  );
}
