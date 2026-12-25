import { ChartKey } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartKey
      items={[
        { key: "newYork", name: "New York", color: 1 },
        { key: "albany", name: "Albany", color: 2 },
        { key: "baltimore", name: "Baltimore", color: 3 },
      ]}
    />
  );
}
