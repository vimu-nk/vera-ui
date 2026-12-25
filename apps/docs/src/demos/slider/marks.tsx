import { Slider } from "@vera-ui/react";

export default function Example() {
  return (
    <Slider
      className="w-72 max-w-full"
      label="Room Temperature"
      defaultValue={21}
      min={16}
      max={26}
      format={{ style: "unit", unit: "celsius" }}
      marks={[{ value: 16, label: "Cool" }, 21, { value: 26, label: "Warm" }]}
    />
  );
}
