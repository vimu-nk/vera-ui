import { ChartFrame } from "@vera-ui/react";
import { YardBlock } from "@vera-ui/shipping";
import { yard } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Block B2">
      <YardBlock stacks={yard.find((each) => each.name === "B2")?.stacks ?? []} tiers={5} />
    </ChartFrame>
  );
}
