import { AreaChart } from "@vera-ui/react";
import { energy, sources } from "../business";

export default function Example() {
  return (
    <AreaChart
      label="Energy by Source, in kWh"
      data={energy}
      x="month"
      series={sources}
      unfinished
    />
  );
}
