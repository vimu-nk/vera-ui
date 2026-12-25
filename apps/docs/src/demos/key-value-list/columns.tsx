import { FormattedValue, KeyValueList } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyValueList
      columns={4}
      items={[
        { label: "Vehicle", value: "Delivery Van 4" },
        { label: "Plate", value: "OSM-9423" },
        { label: "Distance", value: <FormattedValue value={48210} type="unit" unit="kilometer" /> },
        { label: "Next Service", value: "January 14, 2027" },
        { label: "Note", value: "The rear left tire was changed in November.", wide: true },
      ]}
    />
  );
}
