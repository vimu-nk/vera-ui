import {
  Button,
  Container,
  EmptyState,
  ItemList,
  SegmentedControl,
  SkeletonGroup,
  SkeletonText,
} from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [state, setState] = useState("full");
  return (
    <div className="mx-auto grid max-w-lg gap-4">
      <SegmentedControl
        aria-label="State"
        value={state}
        onValueChange={setState}
        options={[
          { value: "full", label: "Full" },
          { value: "loading", label: "Loading" },
          { value: "empty", label: "Empty" },
          { value: "broken", label: "Broken" },
        ]}
      />
      <Container title="Vehicles in the Workshop" padding="none" className="min-h-64">
        {state === "full" && (
          <ItemList
            label="Vehicles in the Workshop"
            items={[
              { id: "1", title: "UTT-6173", description: "Bay 2, new brakes" },
              { id: "2", title: "KPO-4321", description: "Bay 4, yearly test" },
              { id: "3", title: "AEM-2570", description: "Waiting for a part" },
            ]}
          />
        )}
        {state === "loading" && (
          <SkeletonGroup label="Loading Vehicles" className="grid gap-6 p-4">
            {[0, 1, 2].map((row) => (
              <SkeletonText key={row} lines={2} index={row} />
            ))}
          </SkeletonGroup>
        )}
        {state === "empty" && (
          <EmptyState kind="all-done" size="sm" headingLevel={4} title="The Workshop Is Empty">
            Every vehicle is back on the road.
          </EmptyState>
        )}
        {state === "broken" && (
          <EmptyState
            kind="error"
            size="sm"
            headingLevel={4}
            title="The List Couldn't Load"
            actions={
              <Button size="sm" onClick={() => setState("full")}>
                Try Again
              </Button>
            }
          >
            The vehicles are fine. We just can't reach them right now.
          </EmptyState>
        )}
      </Container>
    </div>
  );
}
