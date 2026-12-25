import { Gauge } from "@vera-ui/react";

export default function Example() {
  return (
    <Gauge
      label="Engine Temperature"
      value={88}
      min={40}
      max={120}
      format={{ type: "unit", unit: "celsius" }}
      zones={[
        { to: 60, tone: "neutral", label: "Cold" },
        { to: 95, tone: "success", label: "Normal" },
        { to: 105, tone: "warning", label: "Running Hot" },
        { tone: "danger", label: "Stop Now" },
      ]}
    />
  );
}
