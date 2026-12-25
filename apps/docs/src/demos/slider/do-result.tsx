import { LiveValue, Slider } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [distance, setDistance] = useState(20);
  return (
    <div className="flex w-60 flex-col gap-3">
      <Slider
        label="Within"
        value={distance}
        onValueChange={(value) => setDistance(value as number)}
        min={5}
        max={50}
        step={5}
        format={{ style: "unit", unit: "kilometer" }}
      />
      <p className="type-body-01">
        <LiveValue value={Math.round(distance * 0.7)} /> garages nearby
      </p>
    </div>
  );
}
