import { Select } from "@vera-ui/react";

const list = (from: number, count: number) =>
  Array.from({ length: count }, (_, i) => ({ value: `${from + i}`, label: `${from + i}` }));

export default function Example() {
  return (
    <div className="flex gap-2">
      <Select aria-label="Day" defaultValue="31" items={list(1, 31)} />
      <Select aria-label="Month" defaultValue="2" items={list(1, 12)} />
      <Select aria-label="Year" defaultValue="1991" items={list(1950, 60)} />
    </div>
  );
}
