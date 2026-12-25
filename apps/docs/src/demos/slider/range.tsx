import { Slider } from "@vera-ui/react";

export default function Example() {
  return (
    <Slider
      className="w-72 max-w-full"
      label="Price per Night"
      defaultValue={[60, 140]}
      max={300}
      step={5}
      format={{ style: "currency", maximumFractionDigits: 0 }}
    />
  );
}
