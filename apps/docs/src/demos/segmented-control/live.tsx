import { LiveValue, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

const sales = { day: 4_126, week: 28_904, month: 117_429 };

export default function Example() {
  const [range, setRange] = useState<keyof typeof sales>("week");
  return (
    <div className="flex w-64 flex-col gap-4">
      <SegmentedControl
        aria-label="Time Range"
        value={range}
        onValueChange={(value) => setRange(value as keyof typeof sales)}
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
        ]}
      />
      <div>
        <div className="type-label-01 text-text-secondary">Cafeteria Sales</div>
        <div className="type-metric-02">
          <LiveValue type="currency" value={sales[range]} />
        </div>
      </div>
    </div>
  );
}
