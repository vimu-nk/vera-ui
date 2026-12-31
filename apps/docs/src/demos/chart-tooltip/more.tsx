import { BarChart, ChartTooltip, formatValue, useFormat } from "@vera-ui/react";

const pay = [
  { month: "2026-08", name: "August 2026", pay: 455_000, people: 231 },
  { month: "2026-09", name: "September 2026", pay: 461_000, people: 233 },
  { month: "2026-10", name: "October 2026", pay: 472_000, people: 238 },
  { month: "2026-11", name: "November 2026", pay: 468_000, people: 240 },
];

export default function Example() {
  // The language and the currency of your app.
  const settings = useFormat();
  return (
    <BarChart
      label="Net Pay by Month"
      data={pay}
      x="month"
      series={[{ key: "pay", name: "Net Pay" }]}
      format={{ type: "currency" }}
      tooltip={(row) => (
        <ChartTooltip
          title={row.name}
          rows={[
            {
              key: "pay",
              name: "Net Pay",
              value: formatValue(row.pay, { type: "currency" }, settings),
              color: 1,
            },
          ]}
          footer={`For ${row.people} people`}
        />
      )}
    />
  );
}
