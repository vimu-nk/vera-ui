import { KeyValueList, Person } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyValueList
      columns={2}
      className="w-[30rem] max-w-full"
      items={[
        { label: "Employee Number", value: "417", copy: "417" },
        { label: "Department", value: "Warehouse" },
        { label: "Line Manager", value: <Person name="Tom Beckett" size="sm" /> },
        { label: "Last Day", value: null },
      ]}
    />
  );
}
