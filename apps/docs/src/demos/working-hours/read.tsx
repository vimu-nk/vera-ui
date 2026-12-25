import { WorkingHours } from "@vera-ui/react";

const open = [
  { from: "08:00", to: "12:00" },
  { from: "13:00", to: "17:00" },
];

export default function Example() {
  return (
    <div className="w-96 max-w-full">
      <WorkingHours
        readOnly
        label="Albany Branch"
        value={{
          days: { 1: open, 2: open, 3: open, 4: open, 5: open },
          special: [{ day: "2026-12-25", name: "Christmas Day" }],
        }}
      />
    </div>
  );
}
