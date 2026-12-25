import { SelectPanel } from "@vera-ui/react";

export default function Example() {
  return (
    <SelectPanel
      label="Depot"
      multiple={false}
      items={[
        { value: "albany", label: "Albany", count: 42 },
        { value: "raleigh", label: "Raleigh", count: 31 },
        { value: "providence", label: "Providence", count: 9 },
      ]}
      defaultValue={["albany"]}
    />
  );
}
