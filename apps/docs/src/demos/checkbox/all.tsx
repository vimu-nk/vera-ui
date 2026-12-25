import { CheckboxGroup } from "@vera-ui/react";

export default function Example() {
  return (
    <CheckboxGroup
      label="Depots in This Report"
      selectAll="All Depots"
      defaultValue={["albany"]}
      options={[
        { value: "albany", label: "Albany" },
        { value: "new-york", label: "New York" },
        { value: "baltimore", label: "Baltimore" },
      ]}
    />
  );
}
