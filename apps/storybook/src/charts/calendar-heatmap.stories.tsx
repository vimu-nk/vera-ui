import { CalendarHeatmap, ChartFrame } from "@vera-ui/react";
import preview from "../../.storybook/preview";
import { absences, holidays } from "./data-round-two";

const meta = preview.meta({
  title: "Charts and Metrics/Calendar Heatmap",
  component: CalendarHeatmap,
  parameters: { layout: "padded" },
  args: { days: absences },
});

export const Default = meta.story({
  render: () => (
    <ChartFrame title="Absences by Day" footer="Weekends are closed">
      <CalendarHeatmap days={absences} valueLabel="People Absent" marked={holidays} />
    </ChartFrame>
  ),
});
