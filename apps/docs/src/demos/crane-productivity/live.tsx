import { ChartFrame } from "@vera-ui/react";
import { CraneProductivity } from "@vera-ui/shipping";
import { cranes, NOW } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Cranes on Vera Horizon" footer="South Terminal, Los Angeles">
      <CraneProductivity
        cranes={cranes}
        target={30}
        started="2026-12-21T23:30:00Z"
        plannedFinish="2026-12-22T17:00:00Z"
        now={NOW}
      />
    </ChartFrame>
  );
}
