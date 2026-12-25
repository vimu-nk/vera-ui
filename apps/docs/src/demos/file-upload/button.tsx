import { FileUpload } from "@vera-ui/react";

export default function Example() {
  return (
    <FileUpload
      aria-label="Contract"
      variant="button"
      multiple={false}
      buttonLabel="Add Contract"
      accept=".pdf"
      hint="One PDF."
    />
  );
}
