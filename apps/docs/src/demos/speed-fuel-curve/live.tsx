import { ChartFrame } from "@vera-ui/react";
import { fuelCurve, SpeedFuelCurve } from "@vera-ui/shipping";

export default function Example() {
  return (
    <ChartFrame title="Los Angeles to Savannah" footer="Main engine only, calm sea">
      <SpeedFuelCurve
        curve={fuelCurve({ speed: 21, fuel: 150 }, { from: 12, to: 24 })}
        speed={19}
        actualFuel={118}
        distance={6700}
        price={590}
      />
    </ChartFrame>
  );
}
