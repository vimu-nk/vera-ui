import { ProportionBar } from "@vera-ui/react";

export default function Example() {
  return (
    <ProportionBar
      label="Vehicle Bays"
      total={40}
      parts={[
        { label: "Loading", value: 18 },
        { label: "Repair", value: 7 },
        { label: "Booked", value: 6 },
      ]}
      show="value"
      size="lg"
      className="w-[28rem] max-w-full"
    />
  );
}
