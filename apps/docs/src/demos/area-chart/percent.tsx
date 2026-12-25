import { AreaChart } from "@vera-ui/react";
import { energy, sources } from "../business";

export default function Example() {
  return (
    <AreaChart
      label="Share of Energy by Source"
      data={energy}
      x="month"
      series={sources}
      layout="percent"
    />
  );
}
