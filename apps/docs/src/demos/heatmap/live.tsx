import { ChartFrame, Heatmap } from "@vera-ui/react";
import { gateHours, gateRows } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Trucks at the Gate" footer="Average of the last 8 weeks">
      <Heatmap columns={gateHours} rows={gateRows} valueLabel="Trucks" />
    </ChartFrame>
  );
}
