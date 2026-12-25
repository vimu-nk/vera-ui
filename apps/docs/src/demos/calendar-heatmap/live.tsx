import { CalendarHeatmap, ChartFrame } from "@vera-ui/react";
import { absences } from "../business";

export default function Example() {
  return (
    <ChartFrame title="Absences by Day" footer="Weekends are closed">
      <CalendarHeatmap
        days={absences}
        valueLabel="People Absent"
        marked={{ "2026-09-07": "Labor Day", "2026-12-25": "Christmas Day" }}
      />
    </ChartFrame>
  );
}
