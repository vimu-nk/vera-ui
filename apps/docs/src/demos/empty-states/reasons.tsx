import { Button, EmptyState, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

const REASONS = {
  "first-use": {
    label: "Not Started",
    title: "No Vehicles Yet",
    text: "Add the first one, and its services and costs show up here.",
    action: "Add a Vehicle",
  },
  "no-results": {
    label: "Not Found",
    title: 'No Vehicle Matches "Trnasit"',
    text: "Check the spelling, or look in all depots.",
    action: "Search All Depots",
  },
  "all-done": {
    label: "All Done",
    title: "Nothing to Repair",
    text: "All 42 vehicles are on the road.",
    action: undefined,
  },
  "no-access": {
    label: "No Access",
    title: "Only Payroll Sees This",
    text: "It shows what people earn. Grace Oakley can give you access.",
    action: "Ask Grace",
  },
} as const;

export default function Example() {
  const [kind, setKind] = useState<keyof typeof REASONS>("first-use");
  const { title, text, action } = REASONS[kind];
  return (
    <div className="mx-auto grid max-w-xl gap-4">
      <SegmentedControl
        aria-label="Reason"
        className="max-w-full justify-self-center overflow-x-auto"
        value={kind}
        onValueChange={(next) => setKind(next as keyof typeof REASONS)}
        options={Object.entries(REASONS).map(([value, { label }]) => ({ value, label }))}
      />
      <div className="grid min-h-72 place-items-center">
        <EmptyState
          kind={kind}
          headingLevel={4}
          title={title}
          actions={action && <Button size="sm">{action}</Button>}
        >
          {text}
        </EmptyState>
      </div>
    </div>
  );
}
