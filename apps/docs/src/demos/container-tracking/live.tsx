import { ContainerTracking } from "@vera-ui/shipping";
import { NOW, tracking } from "../voyage";

export default function Example() {
  return (
    <ContainerTracking
      label="VERU 482910 6"
      description="At sea on Vera Horizon. Expected in Savannah on January 7, 14 hours late."
      steps={tracking}
      now={NOW}
    />
  );
}
