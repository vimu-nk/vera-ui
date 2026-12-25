import { ChartFrame, FunnelChart } from "@vera-ui/react";

export default function Example() {
  return (
    <ChartFrame title="Hiring This Year">
      <FunnelChart
        stages={[
          { label: "Applied", value: 1240 },
          { label: "Screened", value: 486 },
          { label: "Interviewed", value: 152 },
          { label: "Offered", value: 41 },
          { label: "Joined", value: 34 },
        ]}
      />
    </ChartFrame>
  );
}
