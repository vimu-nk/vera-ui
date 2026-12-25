import { Field, TagInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Send the Report To"
      description='Try "simon" without the rest.'
      className="w-80 max-w-full"
    >
      <TagInput
        defaultValue={["diana@vera-works.example"]}
        validate={(tag) =>
          tag.includes("@") ? undefined : `"${tag}" is missing the part after the @.`
        }
      />
    </Field>
  );
}
