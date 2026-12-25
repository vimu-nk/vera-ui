import { TargetBar } from "@vera-ui/react";

export default function Example() {
  return (
    <TargetBar
      label="Sales This Quarter"
      value={384_000}
      target={500_000}
      format={{ type: "currency", compact: true }}
      className="w-96 max-w-full"
    />
  );
}
