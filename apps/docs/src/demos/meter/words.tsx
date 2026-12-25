import { Meter } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-80 max-w-full flex-col gap-6">
      <Meter label="Vacation" value={18} max={24} valueText="18 of 24 days" />
      <Meter
        label="Water Tank 2"
        value={7400}
        max={12000}
        format={{ type: "unit", unit: "liter" }}
      />
    </div>
  );
}
