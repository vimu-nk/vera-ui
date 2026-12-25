import { Button, ButtonGroup, Timeline } from "@vera-ui/react";

const now = Date.UTC(2026, 11, 23, 11, 20);
const hour = 3_600_000;

export default function Example() {
  return (
    <div className="w-80 max-w-full">
      <h3 className="type-heading-05">Your Bike Comes Today</h3>
      <p className="mt-1 mb-5 type-body-02">
        Between 1:00 and 3:00 PM. You don't have to do anything.
      </p>
      <Timeline
        label="Your Order"
        now={now}
        items={[
          { id: "1", title: "You Ordered It", date: now - 50 * hour },
          { id: "2", title: "It Left Our Store", date: now - 4 * hour },
          { id: "3", title: "At Your Door", due: now + 3 * hour },
        ]}
      />
      <ButtonGroup className="mt-5">
        <Button variant="secondary">Choose Another Day</Button>
        <Button variant="ghost">Talk to Us</Button>
      </ButtonGroup>
    </div>
  );
}
