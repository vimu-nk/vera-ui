import { KeyValueList } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyValueList
      layout="beside"
      className="w-72"
      items={[
        { label: "Base Pay", value: "$2,480.00" },
        { label: "Overtime", value: "$312.00" },
        { label: "Tax", value: "$418.60", info: "Worked out with the filing status 1257L." },
      ]}
    />
  );
}
