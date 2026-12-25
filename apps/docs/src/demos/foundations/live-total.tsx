import { LiveValue, NumberInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [seats, setSeats] = useState<number | null>(24);
  return (
    <div className="flex flex-wrap items-end gap-6">
      <NumberInput
        aria-label="Seats"
        value={seats}
        onValueChange={setSeats}
        min={1}
        max={60}
        className="w-32"
      />
      <div>
        <div className="type-label-01 text-text-secondary">Trip Cost</div>
        <div className="type-metric-02">
          <LiveValue type="currency" value={(seats ?? 0) * 18.5} />
        </div>
      </div>
    </div>
  );
}
