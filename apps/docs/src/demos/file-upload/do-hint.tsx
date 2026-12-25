import { FileUpload } from "@vera-ui/react";

export default function Example() {
  return (
    <FileUpload
      aria-label="Timesheet"
      className="w-60"
      accept=".csv"
      hint="A CSV file, up to 5 MB."
    />
  );
}
