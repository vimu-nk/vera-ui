import { BarList } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState("");
  return (
    <div className="flex w-96 max-w-full flex-col gap-4">
      <BarList
        label="Why Deliveries Were Late"
        items={[
          { label: "Paperwork Missing", value: 164, description: "Mostly at the port" },
          { label: "Vehicle Not Ready", value: 118, description: "Mostly on Mondays" },
          { label: "Loading Bay Full", value: 72, description: "Between 10:00 AM and 11:00 AM" },
        ]}
        onSelect={(item) => setOpen(item.label)}
      />
      <p className="type-body-compact-01 text-text-secondary">
        {open ? `This would open the deliveries behind "${open}".` : "Choose a reason."}
      </p>
    </div>
  );
}
