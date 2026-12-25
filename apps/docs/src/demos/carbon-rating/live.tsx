import { ChartFrame } from "@vera-ui/react";
import { CarbonRating } from "@vera-ui/shipping";

export default function Example() {
  return (
    <ChartFrame
      title="Carbon Rating of Vera Horizon"
      footer="From noon reports, January 1 to December 22, 2026"
    >
      <CarbonRating
        deadweight={102_000}
        year={2026}
        co2={57_400}
        distance={88_200}
        yearDistance={96_000}
        history={[
          { year: 2023, attained: 6.42 },
          { year: 2024, attained: 6.61 },
          { year: 2025, attained: 6.48 },
        ]}
      />
    </ChartFrame>
  );
}
