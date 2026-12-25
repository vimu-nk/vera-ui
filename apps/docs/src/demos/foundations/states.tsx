import { Container, KeyValueList, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

const states = ["ready", "loading", "empty", "error"] as const;
type State = (typeof states)[number];

export default function Example() {
  const [state, setState] = useState<State>("ready");
  return (
    <div className="flex w-96 max-w-full flex-col gap-4">
      <SegmentedControl
        className="self-start"
        aria-label="State"
        value={state}
        onValueChange={(next) => setState(next as State)}
        options={[
          { value: "ready", label: "Ready" },
          { value: "loading", label: "Loading" },
          { value: "empty", label: "Empty" },
          { value: "error", label: "Failed" },
        ]}
      />
      <Container title="Van DUH-9373" state={state} onRetry={() => setState("ready")}>
        <KeyValueList
          layout="beside"
          items={[
            { label: "Driver", value: "Kevin Shaw" },
            { label: "Next Service", value: "January 12, 2027" },
            { label: "Fuel Card", value: "Active" },
          ]}
        />
      </Container>
    </div>
  );
}
