import { ChartFrame } from "@vera-ui/react";
import { PortRotation } from "@vera-ui/shipping";
import { NOW, rotation } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Voyage 612W" footer="Vera Horizon, Seattle to New York">
      <PortRotation calls={rotation} now={NOW} />
    </ChartFrame>
  );
}
