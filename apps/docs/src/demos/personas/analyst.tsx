import { BarList, Container, Freshness, KeyFigure, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

const costs = {
  month: { total: 48210, change: 0.182, fuel: 21400, repairs: 15960, tolls: 6350, tires: 4500 },
  quarter: {
    total: 126900,
    change: 0.041,
    fuel: 62100,
    repairs: 30800,
    tolls: 19700,
    tires: 14300,
  },
};

export default function Example() {
  const [time, setTime] = useState<"month" | "quarter">("month");
  const { total, change, fuel, repairs, tolls, tires } = costs[time];
  return (
    <div className="grid w-[30rem] max-w-full gap-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="type-heading-03">Fleet Costs</h3>
        <SegmentedControl
          aria-label="Time"
          size="sm"
          value={time}
          onValueChange={(next) => setTime(next as typeof time)}
          options={[
            { value: "month", label: "Month" },
            { value: "quarter", label: "Quarter" },
          ]}
        />
      </div>
      <KeyFigure
        label="Total"
        value={total}
        type="currency"
        decimals={0}
        trend={{ change, type: "percent", goodWhen: "down", comparison: "against last year" }}
      />
      <Container
        title="What It Is Made Of"
        footer={
          <Freshness
            updatedAt={Date.UTC(2026, 11, 23, 14, 28)}
            now={Date.UTC(2026, 11, 23, 14, 30)}
          />
        }
      >
        <BarList
          label="Costs by Kind"
          format={{ type: "currency", decimals: 0 }}
          items={[
            { label: "Fuel", value: fuel },
            { label: "Repairs", value: repairs },
            { label: "Tolls", value: tolls },
            { label: "Tires", value: tires },
          ]}
        />
      </Container>
    </div>
  );
}
