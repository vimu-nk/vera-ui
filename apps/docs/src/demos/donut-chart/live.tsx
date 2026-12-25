import { DonutChart } from "@vera-ui/react";

export default function Example() {
  return (
    <DonutChart
      label="Headcount by Contract"
      totalLabel="People"
      slices={[
        { label: "Permanent", value: 842 },
        { label: "Temporary", value: 214 },
        { label: "Casual", value: 126 },
        { label: "Interns", value: 58 },
      ]}
      className="w-[28rem] max-w-full"
    />
  );
}
