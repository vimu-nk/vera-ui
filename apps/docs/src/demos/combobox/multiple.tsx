import { Combobox, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Invite to the Safety Talk" className="w-80 max-w-full">
      <Combobox
        multiple
        defaultValue={["grace", "tom"]}
        items={[
          { value: "nicole", label: "Nicole Parker" },
          { value: "arthur", label: "Arthur Reed" },
          { value: "grace", label: "Grace Oakley" },
          { value: "tom", label: "Tom Beckett" },
          { value: "diana", label: "Diana Foster" },
        ]}
      />
    </Field>
  );
}
