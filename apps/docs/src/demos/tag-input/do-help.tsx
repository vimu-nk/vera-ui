import { Field, TagInput } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Keywords" description="Press Enter after each word." className="w-60">
      <TagInput defaultValue={["tires"]} />
    </Field>
  );
}
