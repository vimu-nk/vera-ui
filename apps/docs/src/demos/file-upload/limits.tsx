import { Field, FileUpload } from "@vera-ui/react";

export default function Example() {
  return (
    <Field label="Logo" className="w-96 max-w-full">
      <FileUpload
        accept=".svg"
        multiple={false}
        maxSize={100 * 1024}
        hint="One SVG file, up to 100 KB."
      />
    </Field>
  );
}
