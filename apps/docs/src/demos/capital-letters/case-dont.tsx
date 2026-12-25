import { KeyValueList } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyValueList
      items={[
        { label: "DRIVER", value: "HARRY WHITFIELD" },
        { label: "NEXT STOP", value: "NORWICH" },
        { label: "EXPECTED", value: "14:30" },
      ]}
    />
  );
}
