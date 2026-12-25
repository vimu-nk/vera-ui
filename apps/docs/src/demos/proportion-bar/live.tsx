import { ProportionBar } from "@vera-ui/react";

export default function Example() {
  return (
    <ProportionBar
      label="Headcount by Contract"
      parts={[
        { label: "Permanent", value: 842 },
        { label: "Temporary", value: 214 },
        { label: "Casual", value: 126 },
      ]}
      className="w-[28rem] max-w-full"
    />
  );
}
