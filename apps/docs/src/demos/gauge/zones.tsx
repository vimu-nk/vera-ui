import { Gauge } from "@vera-ui/react";

export default function Example() {
  return (
    <Gauge
      label="Cold Room 3"
      value={7.4}
      min={-5}
      max={15}
      format={{ type: "unit", unit: "celsius", decimals: 1 }}
      zones={[
        { to: 0, tone: "warning", label: "Too Cold" },
        { to: 5, tone: "success", label: "Safe" },
        { tone: "danger", label: "Too Warm" },
      ]}
    />
  );
}
