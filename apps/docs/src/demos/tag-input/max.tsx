import { Field, TagInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="Skills"
      description="Up to 3, the most important first."
      className="w-80 max-w-full"
    >
      <TagInput max={3} defaultValue={["Forklift", "First Aid"]} />
    </Field>
  );
}
