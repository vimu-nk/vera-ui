import { ChartFrame, Heatmap } from "@vera-ui/react";
import { gateHours, gateRows } from "../business";

const change = gateRows.map((row) => ({
  label: row.label,
  values: row.values.map((now, h) => (now === null ? null : now - (34 + ((h * 13) % 40)))),
}));

export default function Example() {
  return (
    <ChartFrame title="Trucks Compared With Last Year">
      <Heatmap
        columns={gateHours}
        rows={change}
        valueLabel="Trucks"
        scale="diverging"
        format={{ signed: true }}
      />
    </ChartFrame>
  );
}
