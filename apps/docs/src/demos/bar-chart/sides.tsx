import { BarChart } from "@vera-ui/react";

const bays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => ({
  day,
  morning: [31, 34, 29, 36, 38, 17][i],
  evening: [22, 25, 24, 27, 33, 12][i],
}));

export default function Example() {
  return (
    <BarChart
      label="Bays in Use by Shift"
      data={bays}
      x="day"
      xLabel="Day"
      series={[
        { key: "morning", name: "Morning" },
        { key: "evening", name: "Evening" },
      ]}
    />
  );
}
