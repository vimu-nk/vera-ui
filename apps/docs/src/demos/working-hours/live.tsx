import { WorkingHours, type WorkingWeek } from "@vera-ui/react";
import { useState } from "react";

const open = [{ from: "08:00", to: "17:00" }];

export default function Example() {
  const [week, setWeek] = useState<WorkingWeek>({
    days: { 1: open, 2: open, 3: open, 4: open, 5: [{ from: "08:00", to: "13:00" }] },
    special: [{ day: "2026-12-25", name: "Christmas Day" }],
  });
  return (
    <div className="w-[42rem] max-w-full">
      <WorkingHours value={week} onValueChange={setWeek} />
    </div>
  );
}
