import { ChartFrame } from "@vera-ui/react";
import { EquipmentBalance } from "@vera-ui/shipping";
import { depots } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Empties by Depot" footer="Next 14 days">
      <EquipmentBalance depots={depots} />
    </ChartFrame>
  );
}
