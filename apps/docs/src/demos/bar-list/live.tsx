import { BarList } from "@vera-ui/react";

export default function Example() {
  return (
    <BarList
      label="Orders by City"
      items={[
        { label: "Albany", value: 412 },
        { label: "Raleigh", value: 288 },
        { label: "Cleveland", value: 231 },
        { label: "Providence", value: 97 },
      ]}
      className="w-96 max-w-full"
    />
  );
}
