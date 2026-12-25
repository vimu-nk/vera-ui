import { Field, TextArea } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Reason for the Change" className="w-60">
      <TextArea rows={1} autoGrow={false} />
    </Field>
  );
}
