import { Slider } from "@vera-ui/react";

export default function Example() {
  return (
    <Slider
      className="w-[30rem] max-w-full"
      label="Budget"
      inputs
      format={{ style: "currency", maximumFractionDigits: 0 }}
      defaultValue={[2_000, 6_500]}
      max={10_000}
      step={100}
    />
  );
}
