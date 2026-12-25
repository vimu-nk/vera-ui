import { Container, SegmentedControl } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [state, setState] = useState<"ready" | "loading" | "empty" | "error">("loading");
  return (
    <div className="grid w-96 max-w-full gap-4">
      <SegmentedControl
        aria-label="State"
        size="sm"
        value={state}
        onValueChange={(value) => setState(value as typeof state)}
        options={[
          { value: "loading", label: "Loading" },
          { value: "empty", label: "Empty" },
          { value: "error", label: "Error" },
          { value: "ready", label: "Ready" },
        ]}
      />
      <Container
        title="Open Orders"
        state={state}
        errorText="The orders couldn't load."
        onRetry={() => setState("ready")}
      >
        <p className="type-body-01">Four orders wait for a driver.</p>
      </Container>
    </div>
  );
}
