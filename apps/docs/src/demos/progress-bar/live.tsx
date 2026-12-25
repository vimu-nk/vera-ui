import { ProgressBar } from "@vera-ui/react";

export default function Example() {
  return (
    <ProgressBar
      className="w-80 max-w-full"
      label="Importing Employees"
      value={50}
      description="1,200 of 2,400 rows, about 2 min left"
    />
  );
}
