import { PriorityIndicator } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex gap-6">
      <PriorityIndicator priority="critical" labels={{ critical: "Now" }} />
      <PriorityIndicator priority="medium" labels={{ medium: "This Week" }} />
      <PriorityIndicator priority="low" labels={{ low: "Whenever" }} />
    </div>
  );
}
