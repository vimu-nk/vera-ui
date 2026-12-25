import { TargetBar } from "@vera-ui/react";

export default function Example() {
  return (
    <TargetBar
      label="Fees Collected"
      value={384_000}
      target={500_000}
      expected={410_000}
      format={{ type: "currency", compact: true }}
      className="w-96 max-w-full"
    />
  );
}
