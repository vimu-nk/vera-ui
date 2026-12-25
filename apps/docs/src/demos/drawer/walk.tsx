import { Button, Drawer, DrawerContent, DrawerTrigger } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const drivers = ["Martin Gardner", "Scott Foster", "Alice Whitman"];
  const [at, setAt] = useState(0);
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="secondary" />}>Open the Drivers</DrawerTrigger>
      <DrawerContent
        size="sm"
        title={drivers[at]}
        description="Driver"
        position={`${at + 1} of ${drivers.length}`}
        onPrevious={at > 0 ? () => setAt(at - 1) : undefined}
        onNext={at < drivers.length - 1 ? () => setAt(at + 1) : undefined}
      >
        <p className="type-body-01">Next shift tomorrow at 6:00 AM.</p>
      </DrawerContent>
    </Drawer>
  );
}
