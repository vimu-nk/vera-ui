import { Sparkline } from "@vera-ui/react";

export default function Example() {
  return (
    <Sparkline
      label="Orders Over 12 Months"
      values={[31, 34, 33, 39, 42, 40, 47, 45, 51, 49, 54, 56]}
      width={240}
    />
  );
}
