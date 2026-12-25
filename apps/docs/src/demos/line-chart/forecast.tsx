import { LineChart } from "@vera-ui/react";

const tank = Array.from({ length: 42 }, (_, i) => {
  const level = Math.round(68 + Math.sin(i / 4.2) * 11 - i * 0.45);
  const spread = i < 32 ? null : (i - 31) * 1.6;
  return {
    date: new Date(Date.UTC(2026, 10, 20 + i)).toISOString().slice(0, 10),
    level,
    low: spread === null ? null : level - spread,
    high: spread === null ? null : level + spread,
  };
});

export default function Example() {
  return (
    <LineChart
      label="Water Tank Level"
      data={tank}
      x="date"
      series={[{ key: "level", name: "Level" }]}
      format={{ type: "unit", unit: "liter" }}
      forecastFrom="2026-12-22"
      likely={["low", "high"]}
      references={[{ label: "Order Water", at: 40, tone: "danger" }]}
      curve="smooth"
    />
  );
}
