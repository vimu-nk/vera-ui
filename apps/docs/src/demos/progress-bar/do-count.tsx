import { ProgressBar } from "@vera-ui/react";

export default function Example() {
  return (
    <ProgressBar
      className="w-60"
      label="Sending Pay Stubs"
      value={70}
      description="148 of 212 sent"
    />
  );
}
