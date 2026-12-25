import { type PlannedShift, type ShiftPattern, ShiftSchedule } from "@vera-ui/react";
import { useState } from "react";
import { weekday, ZONE } from "../planning";

const patterns: ShiftPattern[] = [
  { id: "early", name: "Early", from: "06:00", to: "14:00", color: "teal" },
  { id: "late", name: "Late", from: "14:00", to: "22:00", color: "blue" },
];
const shift = (person: string | null, on: number, pattern: string): PlannedShift => ({
  id: `${person}-${on}`,
  person,
  day: weekday(on),
  from: pattern === "early" ? "06:00" : "14:00",
  to: pattern === "early" ? "14:00" : "22:00",
  pattern,
});
const week = [
  ...[0, 1, 2, 3].map((on) => shift("isabel", on, "early")),
  ...[0, 1, 3, 4].map((on) => shift("kevin", on, "late")),
  shift("penny", 2, "late"),
  shift("penny", 4, "early"),
  shift(null, 5, "early"),
];

export default function Example() {
  const [shifts, setShifts] = useState(week);
  return (
    <ShiftSchedule
      label="Albany Warehouse"
      people={[
        { id: "isabel", name: "Isabel Shaw", contract: 40 },
        { id: "kevin", name: "Kevin Mason", contract: 40 },
        { id: "penny", name: "Penny Selby", contract: 24 },
      ]}
      patterns={patterns}
      shifts={shifts}
      leave={[{ id: "1", person: "penny", name: "Vacation", from: weekday(0), to: weekday(1) }]}
      needs={(day) => (day >= weekday(5) ? 1 : 2)}
      timeZone={ZONE}
      onChange={setShifts}
    />
  );
}
