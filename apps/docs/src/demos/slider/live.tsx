import { Slider } from "@vera-ui/react";

export default function Example() {
  return (
    <Slider
      className="w-72 max-w-full"
      label="Shift Length"
      defaultValue={8}
      min={4}
      max={12}
      step={0.5}
      format={{ style: "unit", unit: "hour", unitDisplay: "long" }}
    />
  );
}
