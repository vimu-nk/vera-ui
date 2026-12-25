import { Combobox, Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Assign To" className="w-72">
      <Combobox
        placeholder="Type a Name"
        items={[
          "Nicole Parker",
          "Arthur Reed",
          "Grace Oakley",
          "Tom Beckett",
          "Diana Foster",
          "Simon Webb",
          "Kevin Shaw",
          "Alice Whitman",
        ].map((name) => ({ value: name, label: name }))}
      />
    </Field>
  );
}
