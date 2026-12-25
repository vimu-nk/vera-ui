import { Button, FeatureTour, SearchInput } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid w-80 max-w-full gap-4">
      <div className="flex gap-2">
        <div data-tour="search" className="flex-1">
          <SearchInput aria-label="Search Orders" placeholder="Search orders" />
        </div>
        <Button data-tour="new">New Order</Button>
      </div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Take the Tour
      </Button>
      <FeatureTour
        id="orders-2027"
        open={open}
        onOpenChange={setOpen}
        steps={[
          {
            target: '[data-tour="search"]',
            title: "Find Any Order",
            body: "Search by number, driver or city.",
          },
          {
            target: '[data-tour="new"]',
            title: "Book in Seconds",
            body: "A new order now starts with the driver and the vehicle of your last one.",
          },
        ]}
      />
    </div>
  );
}
