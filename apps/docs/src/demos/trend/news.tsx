import { KeyValueList, Trend } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyValueList
      className="w-80"
      items={[
        { label: "Sales", value: <Trend change={0.082} comparison="on last month" /> },
        { label: "Attendance", value: <Trend change={-0.031} comparison="on last month" /> },
        {
          label: "Late Payments",
          value: <Trend change={-0.24} goodWhen="down" comparison="on last month" />,
        },
        {
          label: "Fuel Used",
          value: <Trend change={0.12} goodWhen="down" comparison="on last month" />,
        },
        {
          label: "Average Age",
          value: <Trend change={0.01} goodWhen="neutral" comparison="on last year" />,
        },
        { label: "Bays in Use", value: <Trend change={0} comparison="on yesterday" /> },
      ]}
    />
  );
}
