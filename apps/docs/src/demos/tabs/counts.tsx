import { Tabs } from "@vera-ui/react";

export default function Example() {
  return (
    <Tabs
      aria-label="Repairs"
      className="w-96 max-w-full"
      items={[
        { value: "open", label: "Open", count: 8, content: "Eight vehicles are waiting." },
        {
          value: "parts",
          label: "Waiting for Parts",
          count: 3,
          content: "The parts come on Monday.",
        },
        { value: "done", label: "Done", content: "Forty since the first of December." },
      ]}
    />
  );
}
