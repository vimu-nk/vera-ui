import { ChartFrame, DivergingBar } from "@vera-ui/react";
import { SHORT } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Spending Against Budget">
      <DivergingBar
        items={[
          { label: "Engineering", value: 62_000 },
          { label: "Operations", value: -31_000 },
          { label: "Maintenance", value: 44_000 },
          { label: "Marketing", value: -58_000 },
          { label: "People", value: -9_000 },
        ]}
        sides={["Under Budget", "Over Budget"]}
        goodWhen="below"
        sort="highest"
        format={SHORT}
      />
    </ChartFrame>
  );
}
