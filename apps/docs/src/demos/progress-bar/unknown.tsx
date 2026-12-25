import { Button, ProgressBar } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [value, setValue] = useState<number | null>(null);
  return (
    <div className="flex w-80 max-w-full flex-col items-start gap-4">
      <ProgressBar
        className="w-full"
        label="Reading the File"
        value={value}
        description={value === null ? "Counting the rows" : "960 of 2,400 rows"}
      />
      <Button size="sm" variant="secondary" onClick={() => setValue(value === null ? 40 : null)}>
        {value === null ? "The Rows Are Counted" : "Start Again"}
      </Button>
    </div>
  );
}
