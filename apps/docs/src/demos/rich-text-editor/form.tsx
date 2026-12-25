import { RichTextEditor } from "@vera-ui/editor";
import { Field } from "@vera-ui/react";

export default function Example() {
  return (
    <Field
      label="What Happened"
      description="Your manager and the safety team can read this."
      required
      className="mx-auto max-w-2xl"
    >
      <RichTextEditor
        name="report"
        rows={3}
        placeholder="What happened, and what did you do about it?"
      />
    </Field>
  );
}
