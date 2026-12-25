import { ChartFrame } from "@vera-ui/react";
import { YardMap } from "@vera-ui/shipping";
import { landmarks, yard } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="South Terminal Yard" footer="Counted every ten minutes">
      <YardMap blocks={yard} landmarks={landmarks} />
    </ChartFrame>
  );
}
