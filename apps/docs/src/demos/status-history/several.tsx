import { type HistoryEntry, StatusHistory } from "@vera-ui/react";

const drills: HistoryEntry[] = Array.from({ length: 12 }, (_, i) => ({
  label: `Drill ${i + 1}`,
  tone: i === 7 ? "danger" : "success",
  text: i === 7 ? "Missed" : "Done in 4 minutes",
}));
const imports: HistoryEntry[] = Array.from({ length: 30 }, (_, i) => ({
  label: `Run ${i + 1}`,
  tone: i === 0 ? "neutral" : "success",
  text: i === 0 ? "Not running yet" : "On time",
}));

export default function Example() {
  return (
    <div className="flex flex-col gap-6">
      <StatusHistory label="Last 12 Fire Drills" entries={drills} summary="1 missed" />
      <StatusHistory label="Attendance Import" entries={imports} summary="100% on time" />
    </div>
  );
}
