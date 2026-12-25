import { Field, InlineMessage, TextInput } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex items-end gap-3">
      <Field label="Job Title" className="w-56">
        <TextInput defaultValue="Night Shift Lead" />
      </Field>
      <div className="flex h-control-md items-center">
        <InlineMessage state="saved" fadeAfter={0}>
          Saved
        </InlineMessage>
      </div>
    </div>
  );
}
