import { Tabs } from "@vera-ui/react";

export default function Example() {
  return (
    <Tabs
      aria-label="Employee Details"
      className="w-96 max-w-full"
      items={[
        { value: "details", label: "Details", content: "Nicole Parker, Warehouse, Night Shift." },
        {
          value: "pay",
          label: "Pay",
          content: "$1,662.00 in December, with 32 hours of overtime.",
        },
        { value: "leave", label: "Leave", content: "11 days left this year." },
      ]}
    />
  );
}
