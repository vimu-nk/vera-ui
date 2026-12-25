import { PriorityIndicator } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="grid gap-3">
      <PriorityIndicator priority="critical" />
      <PriorityIndicator priority="high" />
      <PriorityIndicator priority="medium" />
      <PriorityIndicator priority="low" />
    </div>
  );
}
