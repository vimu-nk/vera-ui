import { DonutChart } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState("");
  return (
    <div className="flex w-[28rem] max-w-full flex-col gap-4">
      <DonutChart
        label="Requests by Kind"
        totalLabel="Requests"
        slices={[
          { label: "Leave", value: 48 },
          { label: "Equipment", value: 31 },
          { label: "Access", value: 17 },
        ]}
        onSelect={(slice) => setOpen(slice.label)}
      />
      <p className="type-body-compact-01 text-text-secondary">
        {open ? `This would open the ${open} requests.` : "Choose a kind in the key."}
      </p>
    </div>
  );
}
