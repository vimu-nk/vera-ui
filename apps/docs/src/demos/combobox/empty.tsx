import { Combobox, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Employee" description='Type "zoe" to see it.' className="w-72">
      <Combobox
        emptyText="Nobody with this name. Try the employee ID."
        items={[
          { value: "nicole", label: "Nicole Parker" },
          { value: "arthur", label: "Arthur Reed" },
        ]}
      />
    </Field>
  );
}
