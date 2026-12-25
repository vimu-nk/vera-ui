import { PriorityIndicator } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-2 type-body-01">
      <div className="flex items-center gap-3">
        <PriorityIndicator priority="critical" showLabel={false} /> The cold store is at 14 °C
      </div>
      <div className="flex items-center gap-3">
        <PriorityIndicator priority="medium" showLabel={false} /> Gate 3 closes slowly
      </div>
      <div className="flex items-center gap-3">
        <PriorityIndicator priority="low" showLabel={false} /> A lamp flickers in Bay 2
      </div>
    </div>
  );
}
