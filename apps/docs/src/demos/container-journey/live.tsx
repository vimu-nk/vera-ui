import { ChartFrame } from "@vera-ui/react";
import { ContainerJourney } from "@vera-ui/shipping";
import { journey } from "../voyage";

export default function Example() {
  return (
    <ChartFrame title="Where the Containers Are" footer="Los Angeles to New York, last 90 days">
      <ContainerJourney steps={journey} />
    </ChartFrame>
  );
}
