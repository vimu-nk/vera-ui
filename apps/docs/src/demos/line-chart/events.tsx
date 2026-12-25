import { LineChart } from "@vera-ui/react";
import { daily } from "../business";

export default function Example() {
  return (
    <LineChart
      label="Orders a Day"
      data={daily}
      x="date"
      series={[{ key: "orders", name: "Orders" }]}
      events={[
        {
          at: "2026-04-03",
          label: "Easter Weekend",
          description: "Most branches closed for four days.",
        },
        {
          at: "2026-08-19",
          label: "Payment Outage",
          description: "Card payments were down for nine hours.",
          tone: "danger",
        },
        { at: "2026-11-02", label: "New App", description: "The new app opened to everyone." },
      ]}
      zoom
    />
  );
}
