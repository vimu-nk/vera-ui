import { KeyValueList } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyValueList
      items={[
        { label: "Driver", value: "Harry Whitfield" },
        { label: "Next Stop", value: "Providence" },
        { label: "Expected", value: "14:30" },
      ]}
    />
  );
}
