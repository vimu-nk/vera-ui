import { ChartFrame } from "@vera-ui/react";
import { PortRotation } from "@vera-ui/shipping";
import { NOW, rotation } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Voyage 612W on the Clock">
      <PortRotation calls={rotation} now={NOW} view="time" />
    </ChartFrame>
  );
}
