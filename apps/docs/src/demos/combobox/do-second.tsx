import { Combobox, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Driver" className="w-64">
      <Combobox
        items={[
          { value: "1", label: "Tom Wright", description: "Albany, Night Shift" },
          { value: "2", label: "Tom Wright", description: "Baltimore, Day Shift" },
        ]}
      />
    </Field>
  );
}
