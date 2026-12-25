import { Field, FileUpload } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Photos of the Damage" className="w-96 max-w-full">
      <FileUpload
        accept="image/*"
        hint="JPG or PNG, up to 10 MB each."
        maxSize={10 * 1024 * 1024}
      />
    </Field>
  );
}
