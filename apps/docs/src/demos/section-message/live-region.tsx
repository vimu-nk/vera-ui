import { Button, SectionMessage } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [checked, setChecked] = useState(false);
  return (
    <div className="flex flex-col items-start gap-4">
      <Button variant="secondary" onClick={() => setChecked(true)}>
        Check the Plan
      </Button>
      {checked && (
        <SectionMessage
          live
          tone="warning"
          title="Two Shifts Overlap"
          className="w-full"
          onDismiss={() => setChecked(false)}
        >
          Tom Beckett works in Albany and in Providence on Tuesday. Move one of the shifts.
        </SectionMessage>
      )}
    </div>
  );
}
