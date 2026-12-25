import { Field, TagInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Send the Report To"
      description="Press Enter after each address."
      className="w-80 max-w-full"
    >
      <TagInput defaultValue={["diana@vera-works.example", "simon@vera-works.example"]} />
    </Field>
  );
}
