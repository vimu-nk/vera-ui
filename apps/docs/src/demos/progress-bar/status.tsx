import { ProgressBar } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid w-80 max-w-full gap-5">
      <ProgressBar label="Import" value={100} status="success" description="2,400 rows are in." />
      <ProgressBar
        label="Import"
        value={62}
        status="error"
        description="It stopped at row 1,488."
      />
    </div>
  );
}
