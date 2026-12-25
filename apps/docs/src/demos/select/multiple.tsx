import { Field, Select } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Depots" className="w-64">
      <Select
        multiple
        defaultValue={["albany", "new-york"]}
        items={[
          { value: "albany", label: "Albany" },
          { value: "new-york", label: "New York" },
          { value: "baltimore", label: "Baltimore" },
          { value: "portland", label: "Portland" },
          { value: "atlantic", label: "Atlantic City" },
        ]}
      />
    </Field>
  );
}
